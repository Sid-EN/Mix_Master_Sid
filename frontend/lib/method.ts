/** 調製手法的顯示名稱與圖示。新增手法時須與後端 RecipeMethod（models/recipe.py）一致。 */
export const METHOD_ZH: Record<string, string> = {
  shake: '搖盪法', stir: '攪拌法', build: '直調法', blend: '攪打法', roll: '滾動法', throw: '拋接法',
}

export const METHOD_ICON: Record<string, string> = {
  shake: '🧊', stir: '🥄', build: '🥃', blend: '🌪️', roll: '🌀', throw: '✨',
}

export const METHOD_CLR: Record<string, string> = {
  shake: '#00BFFF', stir: '#9B59B6', build: '#F5A623', blend: '#2ECC71', roll: '#2ECC71', throw: '#2ECC71',
}
