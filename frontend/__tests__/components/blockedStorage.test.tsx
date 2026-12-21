/**
 * 瀏覽器封鎖網站資料時，連讀取 window.localStorage 都會拋出 SecurityError。
 *
 * 主題與語言的 Provider 包住整個網站，任一個沒接住就是每一頁都顯示
 * 「This page couldn't load」——而一般瀏覽器設定下完全測不出來。
 */
import { act, render, screen } from '@testing-library/react'
import { ThemeProvider, useTheme } from '@/components/ThemeContext'
import { I18nProvider, useI18n } from '@/components/I18nContext'

function Probe() {
  const { theme, toggleTheme } = useTheme()
  const { locale, setLocale } = useI18n()
  return (
    <>
      <p>{theme} {locale}</p>
      <button onClick={toggleTheme}>主題</button>
      <button onClick={() => setLocale('en')}>語言</button>
    </>
  )
}

describe('封鎖網站資料的瀏覽器', () => {
  const original = Object.getOwnPropertyDescriptor(window, 'localStorage')!

  beforeEach(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() { throw new DOMException('denied', 'SecurityError') },
    })
  })
  afterEach(() => Object.defineProperty(window, 'localStorage', original))

  it('仍能顯示並切換主題與語言', () => {
    render(<I18nProvider><ThemeProvider><Probe /></ThemeProvider></I18nProvider>)
    expect(screen.getByText('dark zh-TW')).toBeInTheDocument()

    act(() => screen.getByText('主題').click())
    act(() => screen.getByText('語言').click())
    expect(screen.getByText('light en')).toBeInTheDocument()
  })
})
