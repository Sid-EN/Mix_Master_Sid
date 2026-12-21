/**
 * 安裝提示：對的裝置才顯示對的指引。
 *
 * iPadOS 的 Safari 自稱是 Mac，只看 userAgent 會讓 iPad 使用者永遠看不到
 * 安裝方式；LINE 等 App 的內建瀏覽器則沒有「加入主畫面」，不該出現指引。
 */
import { render, screen } from '@testing-library/react'
import InstallPrompt from '@/components/InstallPrompt'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15'
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15'

function device(props: {
  userAgent: string; platform?: string; maxTouchPoints?: number; serviceWorker?: boolean
}) {
  const { serviceWorker = true, platform = '', maxTouchPoints = 0, userAgent } = props
  Object.entries({ userAgent, platform, maxTouchPoints }).forEach(([key, value]) =>
    Object.defineProperty(navigator, key, { value, configurable: true }))
  if (serviceWorker) {
    Object.defineProperty(navigator, 'serviceWorker', { value: {}, configurable: true })
  } else {
    delete (navigator as unknown as Record<string, unknown>).serviceWorker
  }
}

const hint = () => screen.queryByText(/加入主畫面/)

describe('InstallPrompt', () => {
  beforeEach(() => localStorage.clear())

  it('iPhone 顯示加入主畫面的指引', () => {
    device({ userAgent: IPHONE })
    render(<InstallPrompt />)
    expect(hint()).toBeInTheDocument()
  })

  it('自稱 Mac 的 iPad 也顯示指引', () => {
    device({ userAgent: MAC, platform: 'MacIntel', maxTouchPoints: 5 })
    render(<InstallPrompt />)
    expect(hint()).toBeInTheDocument()
  })

  it('真正的 Mac 不顯示', () => {
    device({ userAgent: MAC, platform: 'MacIntel', maxTouchPoints: 0 })
    render(<InstallPrompt />)
    expect(hint()).not.toBeInTheDocument()
  })

  it('App 內建瀏覽器無法安裝，不顯示指引', () => {
    device({ userAgent: IPHONE, serviceWorker: false })
    render(<InstallPrompt />)
    expect(hint()).not.toBeInTheDocument()
  })
})
