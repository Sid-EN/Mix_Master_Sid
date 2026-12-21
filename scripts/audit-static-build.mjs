/**
 * 檢查靜態版（GitHub Pages）每一頁是否真的能用。
 *
 * 靜態版沒有後端。寫死 API 呼叫的頁面在本機開發時完全正常，
 * 部署上去卻只剩一行「載入失敗」——本機測不出來、CI 也測不到，
 * 因為兩者都跑得起後端。實際發生過：配方比較器與批次換算引擎
 * 在線上完全不能用，卻沒有任何測試會失敗。
 *
 * 需要後端的功能本來就該顯示 StaticModeNotice（明講這是展示版）；
 * 停在錯誤訊息或空白畫面則是缺陷。
 *
 * 專案站台位於 /<repo>/ 之下，因此 AUDIT_BASE 應包含子路徑。
 * 在根路徑測試時，漏掉 basePath 的連結恰好都能通過；
 * 首頁與導覽列幾乎每個連結在線上都是 404，就是這樣漏掉的。
 */
import { chromium } from 'playwright'

const BASE = (process.env.AUDIT_BASE || 'http://localhost:4321').replace(/\/$/, '')
const PAGES = process.argv.slice(2)
if (PAGES.length === 0) {
  console.error('用法：node scripts/audit-static-build.mjs /path1 /path2 …')
  process.exit(2)
}

const { origin, pathname: basePath } = new URL(BASE + '/')

const browser = await chromium.launch()
let total = 0

/** 連結 → 是否正常；同一個連結在每頁的導覽列都會出現，只需查一次 */
const linkStatus = new Map()

async function brokenReason(page, href) {
  const url = new URL(href)
  if (url.origin !== origin) return null
  url.hash = ''
  if (!url.pathname.startsWith(basePath)) return '缺少 basePath'
  if (!linkStatus.has(url.href)) {
    const res = await page.request.get(url.href).catch(() => null)
    linkStatus.set(url.href, res?.ok() ? null : `HTTP ${res?.status() ?? '無回應'}`)
  }
  return linkStatus.get(url.href)
}

const collectLinks = page =>
  page.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => a.href))

for (const path of PAGES) {
  const p = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  const failed = []
  // 靜態主機對不存在的路徑是「成功地」回應 404，不會觸發 requestfailed，
  // 只監聽後者會漏掉所有寫死後端 API 的頁面
  p.on('requestfailed', r => {
    // Next 預先載入連結時會主動中止 HEAD 請求，屬正常行為
    if (r.failure()?.errorText !== 'net::ERR_ABORTED') failed.push(r.url())
  })
  p.on('response', r => {
    if (r.status() >= 400 && r.url().startsWith(origin)) failed.push(r.url())
  })
  const resp = await p.goto(BASE + path, { waitUntil: 'networkidle' }).catch(() => null)
  await p.waitForTimeout(1200)

  const problems = []
  if (!resp || resp.status() >= 400) problems.push(`HTTP ${resp?.status() ?? '無回應'}`)

  const state = await p.evaluate(() => {
    const text = document.body.innerText
    return {
      text,
      hasNotice: /需要完整版/.test(text),
      // 內容量：扣掉導覽列與頁尾之後還剩多少
      length: text.replace(/\s+/g, '').length,
    }
  })

  // 對後端發出的請求在靜態版一定會失敗
  const apiCalls = failed.filter(u => u.includes('/api/'))
  if (apiCalls.length) problems.push(`仍在呼叫後端 API：${apiCalls[0].slice(0, 80)}`)

  const missing = [...new Set(failed.filter(u => !u.includes('/api/') && u.startsWith(origin)))]
  if (missing.length) {
    problems.push(`${missing.length} 個資源載入失敗，例如 ${missing[0].slice(origin.length)}`)
  }

  /*
    只認明確的載入失敗字樣。⚠ 這個符號在學院頁面是安全警語，
    先前一律當成錯誤會淹沒真正的問題。

    「此章節尚無資料」也算：葡萄酒與烈酒百科曾在取不到後端資料時
    安靜地退回這句話，兩頁在線上一直是空的而檢查全數通過。
  */
  const FAILURE = /載入失敗|無法載入|讀取失敗|取得失敗|請稍後再試|此章節尚無資料/
  if (!state.hasNotice && FAILURE.test(state.text)) {
    const line = state.text.split('\n').find(l => FAILURE.test(l))
    problems.push(`畫面停在錯誤訊息：「${line?.trim().slice(0, 40)}」`)
  }

  // 選單展開後才會渲染的連結也要算進去，那裡才是多數頁面的入口
  const links = await collectLinks(p)
  const menu = p.getByRole('button', { name: '全部功能' })
  if (await menu.isVisible().catch(() => false)) {
    await menu.click()
    links.push(...await collectLinks(p))
  }
  for (const href of new Set(links)) {
    const reason = await brokenReason(p, href)
    if (reason) problems.push(`連結失效（${reason}）：${href.slice(origin.length)}`)
  }

  if (problems.length === 0) {
    console.log(`✅ ${path}${state.hasNotice ? '（顯示需要完整版的說明）' : ''}`)
  } else {
    console.log(`❌ ${path}`)
    problems.forEach(x => console.log(`     · ${x}`))
    total += problems.length
  }
  await p.close()
}

// 手機選單是另一組獨立的連結，桌機寬度下不會渲染；每頁相同，查一次即可
{
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } })
  await p.goto(BASE + PAGES[0], { waitUntil: 'networkidle' })
  await p.getByRole('button', { name: '☰' }).click()
  const problems = []
  for (const href of new Set(await collectLinks(p))) {
    const reason = await brokenReason(p, href)
    if (reason) problems.push(`連結失效（${reason}）：${href.slice(origin.length)}`)
  }
  console.log(`${problems.length ? '❌' : '✅'} 手機選單`)
  problems.forEach(x => console.log(`     · ${x}`))
  total += problems.length
  await p.close()
}
await browser.close()
console.log(`\n合計 ${total} 個問題`)
process.exit(total > 0 ? 1 : 0)
