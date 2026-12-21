/**
 * 搜尋呼叫端
 *
 * 在瀏覽器端比對建置期產生的索引，不需要後端，且索引只下載一次。
 */
import { searchAll, resetSearchIndex } from '@/lib/searchClient'

const INDEX = {
  items: [
    {
      source: 'cocktail', id: 'classic-daiquiri', slug: 'classic-daiquiri',
      nameEn: 'Classic Daiquiri', nameZh: '經典黛綺麗',
      description: 'The perfect rum Sour.', descriptionZh: '完美的蘭姆酸酒。',
      tags: ['classic', 'sour'], ingredients: ['bacardi-rum', 'Fresh Lime Juice'],
    },
    {
      source: 'cocktail', id: 'negroni', slug: 'negroni',
      nameEn: 'Negroni', nameZh: '內格羅尼',
      description: 'Italian aperitivo.', descriptionZh: '義大利開胃酒。',
      tags: ['classic', 'bitter'], ingredients: ['gin', 'campari'],
    },
    {
      source: 'prep', id: 'simple-syrup', slug: 'simple-syrup',
      nameEn: 'Simple Syrup', nameZh: '簡易糖漿',
      description: 'One to one sugar and water.', descriptionZh: '一比一糖水。',
      tags: ['syrup'], ingredients: ['白砂糖', 'White Sugar'],
    },
  ],
}

function mockIndex() {
  const fetchMock = jest.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => INDEX,
  })
  global.fetch = fetchMock as unknown as typeof fetch
  return fetchMock
}

describe('searchAll', () => {
  beforeEach(() => {
    resetSearchIndex()
    jest.restoreAllMocks()
  })

  it('空查詢不發出任何請求', async () => {
    const fetchMock = mockIndex()
    const res = await searchAll('   ')
    expect(res.total).toBe(0)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('不依賴後端', async () => {
    const fetchMock = mockIndex()
    await searchAll('gin')
    expect(fetchMock).toHaveBeenCalledWith('/search-index.json')
  })

  it('找得到完全符合的配方', async () => {
    mockIndex()
    const res = await searchAll('daiquiri')
    expect(res.items[0].nameEn).toBe('Classic Daiquiri')
    expect(res.items[0].exact).toBe(true)
  })

  it('打錯字仍找得到，並標示為近似結果', async () => {
    mockIndex()
    const res = await searchAll('daquiri')
    expect(res.items[0].nameEn).toBe('Classic Daiquiri')
    expect(res.items[0].exact).toBe(false)
  })

  it('中文查詢有效', async () => {
    mockIndex()
    const res = await searchAll('黛綺麗')
    expect(res.total).toBe(1)
  })

  it('可搜尋材料', async () => {
    mockIndex()
    const res = await searchAll('campari')
    expect(res.items.map(i => i.nameEn)).toEqual(['Negroni'])
  })

  it('備料也在索引中', async () => {
    mockIndex()
    const res = await searchAll('syrup')
    expect(res.items[0].source).toBe('prep')
  })

  it('不相關的查詢沒有結果', async () => {
    mockIndex()
    expect((await searchAll('zzzzqqq')).total).toBe(0)
  })

  it('依相關性排序', async () => {
    mockIndex()
    const res = await searchAll('classic')
    const scores = res.items.map(i => i.score)
    expect(scores).toEqual([...scores].sort((a, b) => b - a))
  })

  it('limit 限制回傳數量但 total 仍為全部', async () => {
    mockIndex()
    const res = await searchAll('classic', 1)
    expect(res.items).toHaveLength(1)
    expect(res.total).toBeGreaterThan(1)
  })

  it('索引只下載一次', async () => {
    const fetchMock = mockIndex()
    await searchAll('gin')
    await searchAll('rum')
    await searchAll('daiquiri')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('索引載入失敗後下一次搜尋會重試', async () => {
    const fetchMock = jest.fn()
      .mockResolvedValueOnce({ ok: false, status: 404 })
      .mockResolvedValue({ ok: true, status: 200, json: async () => INDEX })
    global.fetch = fetchMock as unknown as typeof fetch
    await expect(searchAll('gin')).rejects.toThrow()
    const res = await searchAll('negroni')
    expect(res.total).toBe(1)
  })
})
