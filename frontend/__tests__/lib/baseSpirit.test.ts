import { detectBaseSpirit } from '@/lib/baseSpirit'

const of = (...slugs: string[]) => detectBaseSpirit(slugs.map(slug => ({ slug })))

describe('detectBaseSpirit', () => {
  it('取第一個屬於烈酒的材料，而不是第一個材料', () => {
    expect(of('campari', 'sweet-vermouth', 'tanqueray-gin')).toBe('gin')
    expect(of('fresh-mint', 'havana-club-7')).toBe('rum')
  })

  it('不會把薑汁啤酒誤判為琴酒', () => {
    expect(of('ginger-beer', 'vodka')).toBe('vodka')
    expect(of('ginger-ale')).toBe('other')
  })

  it('認得名稱裡沒有酒類字樣的材料', () => {
    expect(of('goslings-black-seal')).toBe('rum')
    expect(of('calvados')).toBe('brandy')
    expect(of('del-maguey-vida-mezcal')).toBe('tequila')
  })

  it('沒有烈酒時回傳 other', () => {
    expect(of('prosecco', 'orange-juice')).toBe('other')
    expect(detectBaseSpirit(undefined)).toBe('other')
  })
})