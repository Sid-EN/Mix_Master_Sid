/**
 * 靜態匯出後的收尾。
 *
 * GitHub Pages 預設以 Jekyll 處理，會忽略底線開頭的目錄，
 * 整個 _next 資源目錄都會 404。.nojekyll 用來關閉它。
 * 同時確認分享預覽圖確實產生——它只在建置期產生一次，
 * 缺了不會有任何錯誤，只是分享出去沒有圖。
 */
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const out = join(here, '..', 'out')

if (!existsSync(out)) {
  console.error(`找不到匯出目錄：${out}`)
  process.exit(1)
}

if (!existsSync(join(out, 'opengraph-image.png'))) {
  console.error('找不到 out/opengraph-image.png，分享出去將沒有預覽圖')
  process.exit(1)
}
console.log('分享預覽圖已就緒')

writeFileSync(join(out, '.nojekyll'), '')
console.log('已建立 .nojekyll')

/**
 * 離線清單：安裝為應用程式後，Service Worker 依此下載整個站台。
 *
 * 附上內容雜湊，改版後只需補差異，也能擋下 CDN 尚未更新的舊檔。
 * .txt 是站內換頁的預載資料，佔總量一半；離線時 Next 會改為整頁載入，不需要它。
 */
const SKIP = [
  // .woff 是給不支援 woff2 的舊瀏覽器，本站支援的瀏覽器都用不到
  /\.(txt|xml|map|woff)$/,
  /^(sw\.js|404\.html|\.nojekyll|precache-manifest\.json)$/,
  /^(404|_not-found)\//,
  /^(opengraph|twitter)-image/,
]
const files = readdirSync(out, { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile())
  .map(entry => relative(out, join(entry.parentPath ?? entry.path, entry.name)).replaceAll('\\', '/'))
  .filter(file => !SKIP.some(rule => rule.test(file)))

// 先資源後頁面：下載中斷時，已存下的頁面必定能完整開啟
const rank = file => (file.startsWith('_next/') ? 0 : file.endsWith('.html') ? 2 : 1)
files.sort((a, b) => rank(a) - rank(b) || (a < b ? -1 : 1))

const manifest = files.map(file => [
  file.replace(/(^|\/)index\.html$/, '$1'),
  createHash('sha256').update(readFileSync(join(out, file))).digest('hex').slice(0, 16),
])
if (!manifest.some(([url]) => url === '')) {
  console.error('離線清單缺少首頁')
  process.exit(1)
}
writeFileSync(join(out, 'precache-manifest.json'), JSON.stringify({ files: manifest }))
console.log(`離線清單共 ${manifest.length} 個檔案`)
