/**
 * 由材料判斷基酒類別，供配方列表與隨機轉盤的篩選使用。
 *
 * 依序找第一個屬於烈酒的材料：以金巴利或薄荷開頭的配方，
 * 基酒可能排在第二、第三項。
 */
export type BaseSpirit = 'gin' | 'vodka' | 'rum' | 'tequila' | 'whiskey' | 'brandy' | 'other'

const PATTERNS: [BaseSpirit, RegExp][] = [
  ['gin', /(^|-)gin(-|$)/],
  ['vodka', /vodka/],
  ['rum', /(^|-)(rum|rhum)(-|$)|havana-club|goslings|aguardiente|appleton/],
  ['tequila', /tequila|mezcal/],
  ['whiskey', /whisk(e)?y|bourbon|(^|-)rye(-|$)|scotch/],
  ['brandy', /brandy|cognac|calvados|pisco|grappa/],
]

export function detectBaseSpirit(ingredients?: { slug?: string }[] | null): BaseSpirit {
  for (const { slug } of ingredients ?? []) {
    const hit = PATTERNS.find(([, pattern]) => pattern.test((slug ?? '').toLowerCase()))
    if (hit) return hit[0]
  }
  return 'other'
}