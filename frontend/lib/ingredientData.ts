/**
 * 材料目錄
 *
 * 「我的酒櫃」需要分類、酒精度、顏色與風味標籤才能列出可調的配方。
 * 讀取建置期產生的精簡檔；不經後端的理由見 recipeCache.ts。
 */

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || ''

export interface IngredientRecord {
  id: string
  name: string
  nameZh: string
  category: string
  abv: number | null
  colorHex: string | null
  flavorTags: string[]
  subcategory: string
  aroma: string[]
  taste: string[]
}

let pending: Promise<IngredientRecord[]> | null = null

/** 載入一次後於同一次瀏覽期間共用 */
export function loadIngredients(): Promise<IngredientRecord[]> {
  if (!pending) {
    pending = fetch(`${BASE_PATH}/ingredients.json`)
      .then(res => {
        if (!res.ok) throw new Error(`材料載入失敗：${res.status}`)
        return res.json()
      })
      .then((data: { items?: any[] }) =>
        (data.items ?? []).map(i => ({
          id: i.id || i.slug,
          name: i.name || i.nameEn || '',
          nameZh: i.nameZh || i.name || '',
          category: i.category || 'other',
          abv: i.abv ?? null,
          colorHex: i.colorHex ?? null,
          flavorTags: i.flavorTags || [],
          subcategory: i.subcategory || '',
          aroma: i.aroma || [],
          taste: i.taste || [],
        })),
      )
      .catch(err => {
        pending = null            // 失敗不留下壞掉的 promise，容許重試
        throw err
      })
  }
  return pending
}

/** 測試與熱重載用 */
export function resetIngredients(): void {
  pending = null
}
