/**
 * 完整版的離線清單
 *
 * 漏列的頁面離線時只會看到離線頁，漏列的 JS 會讓頁面變成不能操作的空殼——
 * 兩者線上都看不出來，因此在這裡把規則釘住。
 */
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fullManifestFiles, routesFromPageDirs } from '@/lib/offlineManifest'

describe('routesFromPageDirs', () => {
  it('首頁為空字串，其餘不含開頭斜線', () => {
    expect(routesFromPageDirs(['', 'academy', 'academy/spirits'], {}))
      .toEqual(['', 'academy', 'academy/spirits'])
  })

  it('路由群組不出現在網址', () => {
    expect(routesFromPageDirs(['recipes/(list)'], {})).toEqual(['recipes'])
  })

  it('動態路由依提供的值展開', () => {
    expect(routesFromPageDirs(['recipes/[slug]'], { 'recipes/[slug]': ['negroni', 'gimlet'] }))
      .toEqual(['recipes/gimlet', 'recipes/negroni'])
  })

  it('建置期不知道值的動態路由略過', () => {
    expect(routesFromPageDirs(['shared/[token]', 'recipes/mine/[slug]/versions'], {})).toEqual([])
  })

  it('私有資料夾與平行路由不是網址', () => {
    expect(routesFromPageDirs(['_components/x', '@modal/login'], {})).toEqual([])
  })
})

describe('fullManifestFiles', () => {
  const files = fullManifestFiles({
    pageDirs: ['', 'glossary', 'recipes/[slug]'],
    params: { 'recipes/[slug]': ['negroni'] },
    assets: ['chunks/a.js', 'media/inter.woff2', 'media/inter.woff', 'chunks/a.js.map', 'css/b.css'],
    publicFiles: ['sw.js', 'offline.html', 'icons/icon.svg', 'recipe-data.json'],
  })

  it('建置產物加上 /_next/static/ 前綴', () => {
    expect(files).toContain('_next/static/chunks/a.js')
    expect(files).toContain('_next/static/css/b.css')
    expect(files).toContain('_next/static/media/inter.woff2')
  })

  it('不含舊瀏覽器用的 .woff、除錯用的 .map 與 sw.js', () => {
    expect(files).not.toContain('_next/static/media/inter.woff')
    expect(files).not.toContain('_next/static/chunks/a.js.map')
    expect(files).not.toContain('sw.js')
  })

  it('包含離線頁、圖示與資料檔', () => {
    expect(files).toEqual(expect.arrayContaining(['offline.html', 'icons/icon.svg', 'recipe-data.json']))
  })

  it('先資源、再資料檔、最後頁面', () => {
    // 下載中斷時，已存下的頁面必須能完整開啟
    const lastAsset = files.indexOf('_next/static/media/inter.woff2')
    const firstPublic = files.indexOf('icons/icon.svg')
    const firstPage = files.indexOf('')
    expect(lastAsset).toBeLessThan(firstPublic)
    expect(firstPublic).toBeLessThan(firstPage)
    expect(files.slice(firstPage)).toEqual(['', 'glossary', 'recipes/negroni'])
  })
})

describe('本專案的頁面', () => {
  const app = join(__dirname, '..', '..', 'app')
  const pageDirs = (readdirSync(app, { recursive: true }) as string[])
    .map(file => file.replaceAll('\\', '/'))
    .filter(file => /(^|\/)page\.tsx$/.test(file))
    .map(file => file.split('/').slice(0, -1).join('/'))
  const routes = routesFromPageDirs(pageDirs, {
    'recipes/[slug]': ['negroni'],
    'prep/[slug]': ['simple-syrup'],
  })

  it('涵蓋學院、工具與備料等未必造訪過的頁面', () => {
    expect(routes).toEqual(expect.arrayContaining([
      '', 'recipes', 'recipes/negroni', 'prep', 'prep/simple-syrup',
      'academy/spirits', 'tools/abv', 'glossary', 'batch', 'dashboard',
    ]))
  })

  it('沒有留下未展開的動態路由', () => {
    expect(routes.filter(r => r.includes('['))).toEqual([])
  })
})
