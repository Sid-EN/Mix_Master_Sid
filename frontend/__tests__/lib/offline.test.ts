/**
 * 完整離線
 *
 * 這裡守的是最容易出錯、又最難察覺的一點：靜態版的網址帶結尾斜線，
 * 少了它 GitHub Pages 會回 301，存進快取的是重新導向而不是頁面本身，
 * 離線時打開就是空白——線上測試完全看不出問題。
 */
import { offlineUrls, type OfflineStatus } from '@/lib/offline'

describe('offlineUrls', () => {
  const slugs = ['classic-daiquiri', 'negroni']

  it('包含首頁、配方庫與資料檔', () => {
    const urls = offlineUrls(slugs, false)
    expect(urls).toContain('/')
    expect(urls).toContain('/recipes')
    expect(urls).toContain('/search-index.json')
    expect(urls).toContain('/recipes-summary.json')
    expect(urls).toContain('/recipe-data.json')
  })

  it('包含每一份配方的詳情頁', () => {
    const urls = offlineUrls(slugs, false)
    expect(urls).toContain('/recipes/classic-daiquiri')
    expect(urls).toContain('/recipes/negroni')
  })

  it('靜態版的頁面網址帶結尾斜線', () => {
    // 少了斜線會存到 301 重新導向，離線時打不開
    const urls = offlineUrls(slugs, true)
    expect(urls).toContain('/recipes/')
    expect(urls).toContain('/recipes/classic-daiquiri/')
  })

  it('資料檔不加結尾斜線', () => {
    const urls = offlineUrls(slugs, true)
    expect(urls).toContain('/search-index.json')
    expect(urls).not.toContain('/search-index.json/')
  })

  it('沒有配方時仍包含基本頁面', () => {
    expect(offlineUrls([], false).length).toBeGreaterThan(0)
  })

  it('數量為基本頁面加上每份配方', () => {
    const base = offlineUrls([], false).length
    expect(offlineUrls(slugs, false)).toHaveLength(base + slugs.length)
  })
})

/**
 * 安裝後自動下載：只在該下載時下載。
 * 一般訪客不該被迫下載整個站台，清除過的人也不該每次開啟又被下載回來。
 */
describe('ensureOffline', () => {
  const ensure = async (status: Partial<OfflineStatus>, opts: { installed: boolean; isStatic?: boolean }) => {
    const sent: { type: string; urls?: string[] | null }[] = []
    const active = {
      state: 'activated',
      postMessage: (message: { type: string }, [port]: [{ reply: (data: unknown) => void }]) => {
        sent.push(message)
        port.reply(message.type === 'OFFLINE_STATUS'
          ? { type: 'OFFLINE_STATUS', count: 0, wanted: null, ...status }
          : { type: 'OFFLINE_DONE', done: 1, total: 1, failed: 0 })
      },
    }
    Object.defineProperty(navigator, 'serviceWorker', {
      value: { ready: Promise.resolve({ active }) }, configurable: true,
    })
    // jsdom 沒有 MessageChannel
    ;(global as unknown as { MessageChannel: unknown }).MessageChannel = class {
      port1: { onmessage?: (e: { data: unknown }) => void } = {}
      port2 = { reply: (data: unknown) => this.port1.onmessage?.({ data }) }
    }
    jest.resetModules()
    jest.doMock('@/lib/staticMode', () => ({ IS_STATIC: opts.isStatic ?? true }))
    const { ensureOffline } = await import('@/lib/offline')
    await ensureOffline(opts.installed)
    return sent.filter(m => m.type === 'DOWNLOAD_OFFLINE')
  }

  it('安裝後自動下載整個站台', async () => {
    expect(await ensure({}, { installed: true })).toEqual([{ type: 'DOWNLOAD_OFFLINE', urls: null }])
  })

  it('未安裝也沒要求過的訪客不下載', async () => {
    expect(await ensure({}, { installed: false })).toEqual([])
  })

  it('曾主動下載者，改版後自動補齊', async () => {
    expect(await ensure({ wanted: true }, { installed: false })).toHaveLength(1)
  })

  it('清除過離線內容後不再自動下載', async () => {
    expect(await ensure({ wanted: false }, { installed: true })).toEqual([])
  })

  it('完整版沒有建置期清單，不自動下載', async () => {
    expect(await ensure({}, { installed: true, isStatic: false })).toEqual([])
  })
})
