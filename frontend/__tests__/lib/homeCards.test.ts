/**
 * 首頁卡片必須連到與標題相符的頁面。
 *
 * 「冰塊百科」曾連到調酒技法、「宿醉指南」連到辭典等共 6 張：目標頁面存在，
 * 連結檢查不會發現，但使用者點下去看到的不是他要的內容。
 */
import { existsSync, readFileSync } from 'fs'
import { join } from 'path'

const app = join(__dirname, '../../app')
const source = readFileSync(join(app, 'page.tsx'), 'utf8')
const cards = Object.fromEntries(
  [...source.matchAll(/title: '([^']+)'.*?href: '([^']+)'/g)].map(m => [m[1], m[2]]),
)

describe('首頁卡片', () => {
  it.each([
    ['冰塊百科', '/academy/ice'],
    ['杯型百科', '/academy/glassware'],
    ['裝飾藝術', '/academy/garnish'],
    ['分子調酒', '/academy/molecular'],
    ['宿醉指南', '/academy/hangover'],
    ['稀釋模擬器', '/tools/dilution'],
  ])('%s 連到 %s', (title, href) => {
    expect(cards[title]).toBe(href)
  })

  it('每張卡片的頁面都存在', () => {
    const missing = Object.values(cards).filter(href =>
      !existsSync(join(app, href, 'page.tsx')) && !existsSync(join(app, href, '(list)/page.tsx')))
    expect(Object.keys(cards).length).toBeGreaterThan(12)
    expect(missing).toEqual([])
  })
})
