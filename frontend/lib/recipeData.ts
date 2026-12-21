/**
 * 配方的細部資料（材料用量、風味、標籤）
 *
 * 派對規劃需要用量、口味統計需要風味與標籤，兩者都不需要步驟與典故。
 * 讀取建置期產生的精簡檔，且僅在真正需要的頁面才載入；
 * 不經後端的理由見 recipeCache.ts。
 */
import type { PlanRecipe } from './partyPlan'

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || ''

export interface RecipeData {
  recipes: PlanRecipe[]
  ingredientNames: Record<string, string>
}

let pending: Promise<RecipeData> | null = null

/** 載入一次後於同一次瀏覽期間共用 */
export function loadRecipeData(): Promise<RecipeData> {
  if (!pending) {
    pending = fetch(`${BASE_PATH}/recipe-data.json`).then(res => {
      if (!res.ok) throw new Error(`配方資料載入失敗：${res.status}`)
      return res.json() as Promise<RecipeData>
    }).catch(err => {
      pending = null            // 失敗不留下壞掉的 promise，容許重試
      throw err
    })
  }
  return pending
}

/** 測試與熱重載用 */
export function resetRecipeData(): void {
  pending = null
}
