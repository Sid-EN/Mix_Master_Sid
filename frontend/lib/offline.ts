/**
 * 完整離線
 *
 * Service Worker 原本只快取「造訪過」的頁面：出門在外想查一杯沒看過的酒
 * 就沒轍。此模組把整個站台下載下來：安裝為應用程式時自動進行，
 * 也可由使用者在儀表板主動下載。
 *
 * 下載的內容存在獨立的快取，不會被執行期快取的淘汰機制清掉——
 * 特意下載的東西不該因為多逛了幾頁就消失。
 */
import { IS_STATIC } from './staticMode'

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || ''

export interface OfflineProgress {
  done: number
  total: number
  failed: number
  finished: boolean
}

export interface OfflineStatus {
  count: number
  /** 使用者是否要離線內容；null 表示從未決定過 */
  wanted: boolean | null
}

/** 是否以安裝後的應用程式開啟 */
export function isStandalone(): boolean {
  return !!window.matchMedia?.('(display-mode: standalone)').matches
    || (window.navigator as Navigator & { standalone?: boolean }).standalone === true
}

export function isSupported(): boolean {
  return typeof navigator !== 'undefined' && 'serviceWorker' in navigator
}

async function activeWorker(): Promise<ServiceWorker | null> {
  if (!isSupported()) return null
  const { active } = await navigator.serviceWorker.ready
  // 新版接管時會先進入 activating，此時還在搬移舊版資料，問到的狀態不準
  if (active?.state === 'activating') {
    await new Promise<void>(resolve => {
      active.addEventListener('statechange', () => resolve(), { once: true })
    })
  }
  return active
}

/** 送出訊息並等待 Service Worker 以 MessageChannel 回覆 */
function ask<T>(worker: ServiceWorker, message: object, timeoutMs = 5000): Promise<T> {
  return new Promise((resolve, reject) => {
    const channel = new MessageChannel()
    const timer = setTimeout(() => reject(new Error('Service Worker 沒有回應')), timeoutMs)
    channel.port1.onmessage = event => {
      clearTimeout(timer)
      resolve(event.data as T)
    }
    worker.postMessage(message, [channel.port2])
  })
}

export async function offlineStatus(): Promise<OfflineStatus | null> {
  const worker = await activeWorker()
  if (!worker) return null
  try {
    return await ask<OfflineStatus>(worker, { type: 'OFFLINE_STATUS' })
  } catch {
    return null
  }
}

/** 已下載的離線項目數 */
export async function offlineCount(): Promise<number | null> {
  return (await offlineStatus())?.count ?? null
}

/**
 * 要下載的網址清單（完整版用；靜態版改用建置期產生的清單）。
 *
 * 配方詳情頁與其資料檔；靜態版的路徑帶結尾斜線（trailingSlash: true），
 * 少了它 GitHub Pages 會回 301 而存進快取的是重新導向，離線時打不開。
 */
export function offlineUrls(slugs: string[], trailingSlash: boolean): string[] {
  const suffix = trailingSlash ? '/' : ''
  return [
    `${BASE_PATH}/`,
    `${BASE_PATH}/recipes${suffix}`,
    `${BASE_PATH}/search-index.json`,
    `${BASE_PATH}/recipes-summary.json`,
    `${BASE_PATH}/recipe-data.json`,
    `${BASE_PATH}/ingredients.json`,
    ...slugs.map(slug => `${BASE_PATH}/recipes/${slug}${suffix}`),
  ]
}

/**
 * 開始下載，並在過程中回報進度。
 *
 * 分批抓取而非一次全部併發：一口氣送出上百個請求會拖垮行動網路，
 * 也會讓進度顯示變成毫無資訊的「等待中」。
 *
 * urls 為 null 時由 Service Worker 讀取靜態版的清單，下載整個站台。
 */
export async function downloadOffline(
  urls: string[] | null,
  onProgress: (p: OfflineProgress) => void,
): Promise<OfflineProgress> {
  const worker = await activeWorker()
  if (!worker) throw new Error('此瀏覽器不支援離線下載')

  return new Promise<OfflineProgress>(resolve => {
    const channel = new MessageChannel()
    channel.port1.onmessage = event => {
      const data = event.data as {
        type: string; done: number; total: number; failed: number
      }
      const progress: OfflineProgress = {
        done: data.done,
        total: data.total,
        failed: data.failed,
        finished: data.type === 'OFFLINE_DONE',
      }
      onProgress(progress)
      if (progress.finished) resolve(progress)
    }
    worker.postMessage({ type: 'DOWNLOAD_OFFLINE', urls }, [channel.port2])
  })
}

/**
 * 已安裝或曾要求離線內容時，在背景補齊到最新版。
 *
 * 只安裝卻要自己再去儀表板按下載，等於安裝完離線打不開。
 * 內容相同的檔案會略過，每次開啟都呼叫也不會重複下載。
 * 使用者清除過離線內容則不再自動下載。
 */
export async function ensureOffline(installed = isStandalone()): Promise<void> {
  if (!IS_STATIC || !isSupported() || !navigator.onLine) return
  const status = await offlineStatus()
  if (!status || !(status.wanted ?? installed)) return
  // 請瀏覽器在空間不足時不要清掉；不支援或被拒絕都不影響下載
  if (installed) navigator.storage?.persist?.().catch(() => undefined)
  await downloadOffline(null, () => undefined)
}

/**
 * 記住目前頁面，離線時才能重新開啟。
 *
 * 站內換頁不會產生導覽請求，首次造訪時 Service Worker 也還沒接管，
 * 兩種情況它都不知道使用者看了哪一頁。
 */
export async function rememberPage(): Promise<void> {
  const url = window.location.pathname
  const worker = await activeWorker()
  if (!worker) return
  const assets = performance.getEntriesByType('resource')
    .map(entry => entry.name)
    .filter(name => name.startsWith(`${window.location.origin}${BASE_PATH}/_next/static/`))
    .map(name => new URL(name).pathname)
  worker.postMessage({ type: 'CACHE_PAGE', url, assets })
}

/** 清除已下載的離線內容 */
export async function clearOffline(): Promise<number | null> {
  const worker = await activeWorker()
  if (!worker) return null
  try {
    const res = await ask<{ count: number }>(worker, { type: 'CLEAR_OFFLINE' })
    return res.count
  } catch {
    return null
  }
}
