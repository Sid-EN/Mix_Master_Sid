/**
 * 調酒人格測驗的配方連結必須真的存在。
 *
 * 原本由顯示名稱推算網址：Margarita 推成 /recipes/margarita
 * （實際是 classic-margarita）、Piña Colada 推成 pi-a-colada，
 * 18 款代表調酒有 9 款點下去是 404。結果頁要答完整份測驗才看得到，
 * 逐頁檢查的稽核腳本走不到，因此在這裡對照配方資料。
 */
import { readFileSync } from 'fs'
import { join } from 'path'

const source = readFileSync(join(__dirname, '../../app/personality/page.tsx'), 'utf8')
const recipes: { slug: string }[] = JSON.parse(
  readFileSync(join(__dirname, '../../../backend/data/classic_recipes.json'), 'utf8'),
)

const linked = [...source.matchAll(/slug: '([^']+)'/g)].map(m => m[1])

describe('調酒人格的代表調酒', () => {
  it('每個 slug 都對應到配方庫裡的配方', () => {
    const known = new Set(recipes.map(r => r.slug))
    expect(linked.filter(slug => !known.has(slug))).toEqual([])
  })

  it('守門測試本身有效（確實有抓到 slug）', () => {
    expect(linked).toContain('classic-margarita')
  })
})
