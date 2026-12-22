import { createHash } from 'node:crypto'
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fullManifestFiles } from '@/lib/offlineManifest'
import { getClassicRecipes, getPrepRecipes } from '@/lib/staticData'

/**
 * 完整版的離線清單：安裝為應用程式後，Service Worker 依此下載整個站台。
 *
 * 只在建置期產生一次：此時 JS 與 CSS 已編譯完成，頁面檔與 public/ 也都在。
 * 靜態版不經過這裡——build:static 會先移開此路由，
 * 匯出後再由 scripts/finalise-static.mjs 寫入附內容雜湊的同名清單。
 */
export const dynamic = 'force-static'

/** 相對路徑，以 / 分隔；資料夾不存在時為空 */
function listFiles(root: string, dir = ''): string[] {
  const here = join(root, dir)
  if (!existsSync(here)) return []
  return readdirSync(here, { withFileTypes: true }).flatMap(entry => {
    const rel = dir ? `${dir}/${entry.name}` : entry.name
    if (entry.isDirectory()) return listFiles(root, rel)
    return entry.isFile() ? [rel] : []
  })
}

const PAGE_FILE = /^page\.(tsx|ts|jsx|js)$/

export function GET() {
  const cwd = process.cwd()
  const assets = listFiles(join(cwd, '.next', 'static'))
  // 少了 JS 與 CSS，下載的頁面離線時只是打不開的空殼；寧可建置失敗也不要默默出錯
  if (process.env.NODE_ENV === 'production' && assets.length === 0) {
    throw new Error('找不到 .next/static，無法產生離線清單')
  }

  const pageDirs = listFiles(join(cwd, 'app'))
    .filter(file => PAGE_FILE.test(file.split('/').pop() ?? ''))
    .map(file => file.split('/').slice(0, -1).join('/'))

  const files = fullManifestFiles({
    pageDirs,
    params: {
      'recipes/[slug]': getClassicRecipes().map(r => r.slug ?? r.id),
      'prep/[slug]': getPrepRecipes().map(r => r.slug ?? r.id),
    },
    assets,
    publicFiles: listFiles(join(cwd, 'public')),
  })

  /**
   * 這一版的識別：與上次下載完成時相同就整份略過，否則重新下載。
   * 頁面文字改了不一定改到 JS 的檔名，因此帶上提交版本；
   * 本機建置沒有提交版本，改用建置時間，每次建置都視為新版。
   */
  const commit = process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA || String(Date.now())
  const build = createHash('sha256').update([commit, ...files].join('\n')).digest('hex').slice(0, 16)

  return Response.json({ build, files: files.map(url => [url]) })
}
