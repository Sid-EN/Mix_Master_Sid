/**
 * 窄螢幕的 ☰ 選單
 *
 * 桌機導覽列在 lg 以下整列隱藏，只存在於那一列的功能在手機與平板
 * 直向就等於不存在。語言切換與帳號入口曾經如此。
 */

import { fireEvent, render, screen, within } from '@testing-library/react'
import Navbar from '../components/layout/Navbar'
import { I18nProvider } from '../components/I18nContext'
import { ProgressProvider } from '../components/ProgressContext'
import { ThemeProvider } from '../components/ThemeContext'
import { LOCALES, LOCALE_META } from '../lib/i18n'

jest.mock('../components/AuthContext', () => ({
  useAuth: () => ({ user: null, ready: true }),
}))

function openMenu() {
  render(
    <ThemeProvider>
      <I18nProvider>
        <ProgressProvider>
          <Navbar />
        </ProgressProvider>
      </I18nProvider>
    </ThemeProvider>,
  )
  fireEvent.click(screen.getByRole('button', { name: '☰' }))
}

beforeEach(() => localStorage.clear())

test('可以切換到每一種語言', () => {
  openMenu()
  const languages = within(screen.getByRole('group'))

  for (const locale of LOCALES) {
    const button = languages.getByRole('button', { name: LOCALE_META[locale].labelNative })
    fireEvent.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'true')
  }
})

test('有帳號入口，點了之後選單會關閉', () => {
  openMenu()
  const entry = screen.getByRole('link', { name: /👤/ })
  expect(entry.getAttribute('href')).toMatch(/^\/account\/?$/)

  fireEvent.click(entry)
  expect(screen.queryByRole('link', { name: /👤/ })).toBeNull()
})
