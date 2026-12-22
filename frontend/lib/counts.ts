/**
 * 頁面文案用的資料筆數。
 *
 * 過去各頁各自寫死「51 道」「121 種」，增加資料後就會漏改。
 * 改由此處統一提供；`__tests__/lib/counts.test.ts` 會比對 backend/data，
 * 筆數不符時測試直接失敗。
 */
export const RECIPE_COUNT = 112
export const INGREDIENT_COUNT = 207
