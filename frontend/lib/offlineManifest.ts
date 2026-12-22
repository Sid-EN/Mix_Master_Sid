/**
 * 完整版的離線清單
 *
 * 靜態版由 scripts/finalise-static.mjs 在匯出後掃描 out/ 產生清單；
 * 完整版沒有匯出目錄，改由 app/precache-manifest.json/route.ts 在建置期
 * 依頁面檔、建置產物與 public/ 組出同樣格式的清單，
 * Service Worker 兩種版本都讀同一個網址。
 *
 * 此處只放不碰檔案系統的部分，方便測試。
 */

/** 不必下載的建置產物：.woff 是給不支援 woff2 的舊瀏覽器，.map 只供除錯 */
const SKIP_ASSET = /\.(woff|map)$/

/** sw.js 自己不需要存進快取；離線清單本身由 Service Worker 另外讀取 */
const SKIP_PUBLIC = /^(sw\.js|precache-manifest\.json)$/

/**
 * 頁面檔所在的資料夾（相對於 app/，以 / 分隔）→ 網址路徑。
 *
 * 路由群組 (list) 不出現在網址；動態路由只在 params 提供了值時展開，
 * 其餘（分享連結、我的配方的版本紀錄）的網址在建置期無從得知，本來就需要連網。
 */
export function routesFromPageDirs(dirs: string[], params: Record<string, string[]>): string[] {
  const routes = new Set<string>()
  for (const dir of dirs) {
    const segments = dir.split('/').filter(s => s && !/^\(.+\)$/.test(s))
    // _private 與 @slot 資料夾不是網址的一部分
    if (segments.some(s => s.startsWith('_') || s.startsWith('@'))) continue
    const route = segments.join('/')
    if (!route.includes('[')) {
      routes.add(route)
      continue
    }
    for (const value of params[route] ?? []) {
      routes.add(route.replace(/\[[^\]]+\]/, encodeURIComponent(value)))
    }
  }
  return [...routes].sort()
}

export interface FullManifestInput {
  /** app/ 下含 page 檔的資料夾 */
  pageDirs: string[]
  /** 動態路由的值，例如 { 'recipes/[slug]': ['negroni', …] } */
  params: Record<string, string[]>
  /** .next/static 下的檔案（相對路徑） */
  assets: string[]
  /** public/ 下的檔案（相對路徑） */
  publicFiles: string[]
}

/**
 * 清單內容，格式與靜態版相同（網址不含開頭斜線，首頁為空字串），
 * 但沒有內容雜湊：頁面在建置期還沒產生，無從計算。
 * 改由整份清單的 build 判斷是否需要重新下載。
 *
 * 先資源、再資料檔、最後頁面：下載中斷時，已存下的頁面必定能完整開啟。
 */
export function fullManifestFiles(input: FullManifestInput): string[] {
  const assets = input.assets
    .filter(file => !SKIP_ASSET.test(file))
    .map(file => `_next/static/${file}`)
    .sort()
  const publicFiles = input.publicFiles.filter(file => !SKIP_PUBLIC.test(file)).sort()
  const pages = routesFromPageDirs(input.pageDirs, input.params)
  return [...new Set([...assets, ...publicFiles, ...pages])]
}
