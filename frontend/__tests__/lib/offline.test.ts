/**
 * 完整離線
 *
 * 安裝後自動下載：只在該下載時下載。
 * 一般訪客不該被迫下載整個站台，清除過的人也不該每次開啟又被下載回來。
 */
import type { OfflineStatus } from '@/lib/offline'

describe('ensureOffline', () => {
  const ensure = async (status: Partial<OfflineStatus>, opts: { installed: boolean; isStatic?: boolean }) => {
    const sent: { type: string }[] = []
    const active = {
      state: 'activated',
      postMessage: (message: { type: string }, [port]: [{ reply: (data: unknown) => void }]) => {
        sent.push(message)
        port.reply(message.type === 'OFFLINE_STATUS'
          ? { type: 'OFFLINE_STATUS', count: 0, wanted: null, ...status }
          : { type: 'OFFLINE_DONE', done: 1, total: 1, failed: 0 })
      },
    }
    Object.defineProperty(navigator, 'serviceWorker', {
      value: { ready: Promise.resolve({ active }) }, configurable: true,
    })
    // jsdom 沒有 MessageChannel
    ;(global as unknown as { MessageChannel: unknown }).MessageChannel = class {
      port1: { onmessage?: (e: { data: unknown }) => void } = {}
      port2 = { reply: (data: unknown) => this.port1.onmessage?.({ data }) }
    }
    jest.resetModules()
    jest.doMock('@/lib/staticMode', () => ({ IS_STATIC: opts.isStatic ?? true }))
    const { ensureOffline } = await import('@/lib/offline')
    await ensureOffline(opts.installed)
    return sent.filter(m => m.type === 'DOWNLOAD_OFFLINE')
  }

  it('安裝後自動下載整個站台', async () => {
    expect(await ensure({}, { installed: true })).toEqual([{ type: 'DOWNLOAD_OFFLINE' }])
  })

  it('未安裝也沒要求過的訪客不下載', async () => {
    expect(await ensure({}, { installed: false })).toEqual([])
  })

  it('曾主動下載者，改版後自動補齊', async () => {
    expect(await ensure({ wanted: true }, { installed: false })).toHaveLength(1)
  })

  it('清除過離線內容後不再自動下載', async () => {
    expect(await ensure({ wanted: false }, { installed: true })).toEqual([])
  })

  it('完整版安裝後同樣自動下載', async () => {
    // 先前完整版沒有清單而略過，安裝後沒看過的頁面離線時都打不開
    expect(await ensure({}, { installed: true, isStatic: false })).toHaveLength(1)
  })
})
