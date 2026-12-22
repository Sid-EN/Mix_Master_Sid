/**
 * 離線稽核：安裝後關掉網路，確認每一頁都還能用。
 *
 * 用法：
 *   靜態版：node scripts/audit-offline.mjs <匯出目錄> [/<repo>]
 *   完整版：node scripts/audit-offline.mjs --upstream http://127.0.0.1:6880
 *
 * 為什麼自己開伺服器，而不用 Playwright 的 context.setOffline：
 * 後者擋不到 Service Worker 發出的請求，離線功能全壞時測試仍會通過。
 * 這裡直接把伺服器關掉，得到的才是使用者拔掉網路後的結果。
 * 完整版由 next start 提供，改在前面架一層轉送，關掉轉送即等同斷網。
 */
import { createServer, request as forwardRequest } from 'node:http'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'
import { chromium } from '@playwright/test'

const args = process.argv.slice(2)
const upstream = args[0] === '--upstream' && args[1] ? new URL(args[1]) : null
const [dir, base = ''] = upstream ? [] : args
if (!upstream && (!dir || !existsSync(join(dir, 'precache-manifest.json')))) {
  console.error('用法：node scripts/audit-offline.mjs <匯出目錄> [/<repo>]')
  console.error('      node scripts/audit-offline.mjs --upstream <完整版網址>')
  console.error('目錄中須有 build:static 產生的 precache-manifest.json')
  process.exit(1)
}
// 靜態版的網址帶結尾斜線（trailingSlash: true），完整版沒有
const slash = upstream ? '' : '/'

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
}

/** 完整版：原樣轉給 next start */
function forward(req, res) {
  const out = forwardRequest({
    host: upstream.hostname,
    port: upstream.port,
    path: req.url,
    method: req.method,
    headers: { ...req.headers, host: upstream.host },
  }, response => {
    res.writeHead(response.statusCode, response.headers)
    response.pipe(res)
  })
  out.on('error', () => res.destroy())
  req.pipe(out)
}

/** 模擬 GitHub Pages：站台在子路徑、目錄補斜線、找不到時回 404.html */
const server = createServer(upstream ? forward : (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost')
  const send = (status, file) => {
    res.writeHead(status, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' })
    res.end(readFileSync(file))
  }
  if (!pathname.startsWith(`${base}/`)) {
    res.writeHead(404).end()
    return
  }
  let file = join(dir, decodeURIComponent(pathname.slice(base.length)))
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!pathname.endsWith('/')) {
      res.writeHead(301, { Location: `${pathname}/` }).end()
      return
    }
    file = join(file, 'index.html')
  }
  if (existsSync(file)) send(200, file)
  else send(404, join(dir, '404.html'))
})
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
const site = `http://127.0.0.1:${server.address().port}${base}`

async function upstreamManifest() {
  const response = await fetch(`${site}/precache-manifest.json`)
  if (!response.ok) {
    console.error(`取不到完整版的離線清單：${response.status}`)
    process.exit(1)
  }
  return response.json()
}
const { files, build } = upstream
  ? await upstreamManifest()
  : JSON.parse(readFileSync(join(dir, 'precache-manifest.json'), 'utf-8'))
// 頁面：首頁、結尾斜線（靜態版）或沒有副檔名（完整版）
const pages = files.map(([url]) => url).filter(url =>
  url === '' || url.endsWith('/') || (!url.startsWith('_next/') && !/\.[a-z0-9]+$/i.test(url)))
const problems = []
if (upstream && !build) problems.push('完整版的離線清單缺少 build')
if (upstream && !files.some(([url]) => url.startsWith('_next/static/'))) {
  problems.push('完整版的離線清單沒有 JS 與 CSS')
}
const browser = await chromium.launch()

/** 讓頁面以為自己是安裝後開啟的 */
const pretendInstalled = context => context.addInitScript(() => {
  const original = window.matchMedia.bind(window)
  window.matchMedia = query => query.includes('display-mode: standalone')
    ? { matches: true, media: query, addEventListener() {}, removeEventListener() {} }
    : original(query)
})

/** 已下載的項目數，以及下載完成時記下的版本（只有完整版會記） */
const offlineState = page => page.evaluate(async () => {
  const cache = await caches.open('mixmaster-offline')
  const keys = await cache.keys()
  const meta = keys.find(k => k.url.endsWith('/__offline-meta__'))
  return {
    count: keys.length - (meta ? 1 : 0),
    build: meta ? (await (await cache.match(meta)).json()).build : undefined,
  }
})

const phone = { viewport: { width: 390, height: 844 } }
const installed = await browser.newContext(phone)
await pretendInstalled(installed)
const first = await installed.newPage()
await first.goto(`${site}/`, { waitUntil: 'networkidle' })

// 完整版的清單只列檔案，數量到了不代表下載完畢；以完成時記下的版本為準
const finished = state => state.count >= files.length && (!upstream || state.build === build)
let state = { count: 0 }
for (let waited = 0; waited < 180 && !finished(state); waited++) {
  await first.waitForTimeout(1000)
  state = await offlineState(first)
}
if (!finished(state)) problems.push(`安裝後未自動下載完整：${state.count} / ${files.length}`)
await first.close()

// 未安裝的訪客：只在站內點過連結，沒有整頁載入過配方頁
const visitor = await browser.newContext(phone)
const visit = await visitor.newPage()
await visit.goto(`${site}/`, { waitUntil: 'networkidle' })
await visit.evaluate(() => navigator.serviceWorker.ready.then(() => true))
await visit.locator(`a[href$="/glossary${slash}"]`).first().click()
await visit.waitForURL(`**/glossary${slash}`)
await visit.waitForTimeout(3000)
await visit.close()

await new Promise(resolve => { server.close(resolve); server.closeAllConnections() })
console.log(`伺服器已關閉，檢查 ${pages.length} 個頁面`)

/** 有內容、有樣式、而且按鈕真的能操作；只看文字會漏掉缺 JS 或 CSS 的空殼 */
async function inspect(page, url) {
  const errors = []
  const onError = error => errors.push(error.message)
  page.on('pageerror', onError)
  try {
    await page.goto(`${site}/${url}`, { waitUntil: 'load', timeout: 20_000 })
    if ((await page.title()).startsWith('離線')) {
      errors.push('顯示離線頁')
    } else {
      await page.waitForFunction(
        () => Object.keys(document.querySelector('nav button') || {}).some(k => k.startsWith('__react')),
        null, { timeout: 8000 },
      ).catch(() => errors.push('頁面無法互動'))
      const state = await page.evaluate(() => ({
        styled: getComputedStyle(document.body).backgroundColor !== 'rgba(0, 0, 0, 0)',
        broken: /載入失敗|無法載入|couldn.t load/.test(document.body.innerText),
      }))
      if (!state.styled) errors.push('沒有樣式')
      if (state.broken) errors.push('頁面顯示載入失敗')
    }
  } catch (error) {
    errors.push(error.message.split('\n')[0])
  }
  page.off('pageerror', onError)
  if (errors.length) problems.push(`/${url}：${[...new Set(errors)].join('、')}`)
}

const app = await installed.newPage()
for (const url of pages) await inspect(app, url)

// 字型沒載入時瀏覽器會默默改用系統字型，不會有任何錯誤
await app.goto(`${site}/`, { waitUntil: 'load' }).catch(() => undefined)
const loaded = await app.evaluate(async () => {
  await document.fonts.ready
  return [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/["']/g, ''))
}).catch(() => [])
for (const font of ['Playfair Display', 'Inter', 'Fira Code']) {
  if (!loaded.includes(font)) problems.push(`字型未載入：${font}`)
}

// 站內點擊：資料請求失敗後，Next 必須退回整頁載入
try {
  await app.goto(`${site}/`, { waitUntil: 'load' })
  await app.getByRole('button', { name: '☰' }).click({ timeout: 5000 })
  await app.locator(`nav a[href$="/random${slash}"]`).first().click({ timeout: 5000 })
  await app.waitForURL(`**/random${slash}`, { timeout: 15_000 })
} catch {
  problems.push('離線時點選單沒有換頁')
}

const revisit = await visitor.newPage()
await inspect(revisit, `glossary${slash}`)

await browser.close()
if (problems.length) {
  console.error(`\n離線有 ${problems.length} 個問題：`)
  problems.forEach(p => console.error(`  ${p}`))
  process.exit(1)
}
console.log(`離線下載 ${files.length} 個檔案，${pages.length} 個頁面全部可用`)
