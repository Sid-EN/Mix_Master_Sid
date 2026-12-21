/** 杯型的中文名稱；未列出的代碼原樣顯示 */
export const GLASS_ZH: Record<string, string> = {
  rocks_glass: '古典杯',
  highball: '高球杯',
  collins: '柯林杯',
  coupe: '碟形杯',
  martini: '馬丁尼杯',
  martini_glass: '馬丁尼杯',
  margarita_glass: '瑪格麗特杯',
  wine_glass: '葡萄酒杯',
  flute: '笛型杯',
  hurricane: '颶風杯',
  tiki_mug: '提基杯',
  copper_mug: '銅杯',
  goblet: '高腳杯',
  julep_cup: '朱利普杯',
  irish_coffee_glass: '愛爾蘭咖啡杯',
  shot_glass: '烈酒杯',
}

export function glassLabel(glass?: string | null): string {
  return glass ? GLASS_ZH[glass] ?? glass.replace(/_/g, ' ') : ''
}