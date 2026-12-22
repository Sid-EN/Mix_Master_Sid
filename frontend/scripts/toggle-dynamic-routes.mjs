/**
 * 在靜態匯出前移出無法靜態產生的檔案，匯出完成後還原。
 *
 * - /shared/[token] 與 /recipes/mine/[slug]/versions：網址取決於執行期才存在的
 *   token 與配方，建置期無從得知
 * - proxy.ts：在伺服器上攔截請求，靜態站台沒有伺服器，Next 不支援兩者並存
 * - /precache-manifest.json：完整版的離線清單。靜態版匯出後另由
 *   finalise-static.mjs 依 out/ 產生附內容雜湊的同名清單
 *
 * 還原步驟由 build:static 以 `;` 串接，即使建置失敗也會執行。
 */
import { existsSync, mkdirSync, renameSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const frontend = join(here, '..')
const parked = join(here, '..', '.parked-routes')

const SERVER_ONLY = [
  join('app', 'shared'),
  join('app', 'recipes', 'mine', '[slug]'),
  join('app', 'precache-manifest.json'),
  'proxy.ts',
]

const mode = process.argv[2]
if (mode !== 'park' && mode !== 'restore') {
  console.error('用法：node scripts/toggle-dynamic-routes.mjs park|restore')
  process.exit(1)
}

mkdirSync(parked, { recursive: true })

for (const path of SERVER_ONLY) {
  const inPlace = join(frontend, path)
  const aside = join(parked, path.replace(/[\\/]/g, '__'))
  const [from, to] = mode === 'park' ? [inPlace, aside] : [aside, inPlace]
  if (!existsSync(from)) continue
  mkdirSync(dirname(to), { recursive: true })
  renameSync(from, to)
  console.log(`${mode === 'park' ? '移出' : '還原'} ${path}`)
}
