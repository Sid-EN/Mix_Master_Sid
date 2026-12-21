import fs from 'fs'
import path from 'path'
import { INGREDIENT_COUNT, RECIPE_COUNT } from '../../lib/counts'

const load = (name: string) =>
  JSON.parse(fs.readFileSync(path.join(__dirname, '../../../backend/data', name), 'utf-8')) as unknown[]

/** 文案中的筆數必須與實際資料一致，否則首頁、SEO 與成就會各說各話 */
describe('資料筆數', () => {
  it('配方數與 classic_recipes.json 一致', () => {
    expect(RECIPE_COUNT).toBe(load('classic_recipes.json').length)
  })

  it('原料數與 ingredients.json 一致', () => {
    expect(INGREDIENT_COUNT).toBe(load('ingredients.json').length)
  })

  it('README 標示的筆數一致', () => {
    const readme = fs.readFileSync(path.join(__dirname, '../../../README.md'), 'utf-8')
    expect(readme).toContain(`Static JSON (${RECIPE_COUNT} recipes · ${INGREDIENT_COUNT} ingredients)`)
  })
})