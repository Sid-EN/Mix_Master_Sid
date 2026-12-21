'use client'

import Link from 'next/link'
import { useState, useRef, useEffect } from 'react'
import SearchModal from '../SearchModal'
import FlavorPreference from '../FlavorPreference'
import XPBar from '../XPBar'
import LanguageSwitcher from '../LanguageSwitcher'
import AccountLink from '../AccountLink'
import { useAuth } from '../AuthContext'
import { useI18n } from '../I18nContext'
import { useTheme } from '../ThemeContext'
import { LOCALES, LOCALE_META } from '@/lib/i18n'
import { IS_STATIC } from '@/lib/staticMode'
import { RECIPE_COUNT } from '@/lib/counts'
import { APP_VERSION } from '@/lib/version'

/* ── All nav items (used by mobile + mega menu) ─────────── */
const NAV_ITEMS = [
  { href: '/',         label: '首頁',       labelEn: 'HOME' },
  { href: '/engine',   label: '配方引擎',   labelEn: 'ENGINE',  icon: '🧪' },
  { href: '/my-bar',   label: '我的酒櫃',   labelEn: 'MY BAR',  icon: '🍸' },
  { href: '/favorites', label: '我的收藏', labelEn: 'FAVORITES', icon: '⭐' },
  { href: '/recipes',  label: '配方庫',     labelEn: 'RECIPES', icon: '📚' },
  { href: '/prep',     label: '備料工坊',   labelEn: 'PREP',    icon: '🫙' },
  { href: '/batch',    label: '批次換算',   labelEn: 'BATCH',   icon: '🧮' },
  { href: '/compare',  label: '配方比較',   labelEn: 'COMPARE', icon: '📊' },
  { href: '/tools',    label: '工具箱',     labelEn: 'TOOLS',   icon: '🛠️' },
  { href: '/academy',  label: '調酒學院',   labelEn: 'ACADEMY', icon: '🎓' },
  { href: '/quiz',     label: '知識測驗',   labelEn: 'QUIZ',    icon: '❓' },
  { href: '/mocktails', label: '無酒精特調', labelEn: 'MOCKTAILS', icon: '🧉' },
]

/* ── Mega Menu column definitions ───────────────────────── */
const MEGA_COLUMNS = [
  {
    title: '調酒創作',
    titleEn: 'CREATE',
    color: 'text-neon-amber',
    items: [
      { href: '/engine',   icon: '🧪', label: '智慧配方引擎', desc: 'AI 驅動風味配對' },
      { href: '/recipes',  icon: '📚', label: '配方庫',       desc: `${RECIPE_COUNT} 道經典與創意酒譜` },
      { href: '/prep',     icon: '🫙', label: '備料工坊',     desc: '糖漿・苦精・浸泡酒' },
      { href: '/compare',  icon: '📊', label: '配方比較器',   desc: '雷達圖並排比較' },
      { href: '/random',   icon: '🎲', label: '隨機轉盤',     desc: '命運之輪選配方' },
      { href: '/mood',     icon: '🎵', label: '情境酒單',     desc: '依心情推薦調酒' },
      { href: '/mocktails', icon: '🧉', label: '無酒精特調', desc: '健康美味零酒精' },
    ],
  },
  {
    title: '個人空間',
    titleEn: 'MY SPACE',
    color: 'text-neon-cyan',
    items: [
      { href: '/dashboard',     icon: '📊', label: '個人儀表板', desc: '統計數據與學習進度' },
      { href: '/my-bar',        icon: '🍸', label: '我的酒櫃', desc: '材料庫存與配方推薦' },
      { href: '/favorites',     icon: '⭐', label: '我的收藏', desc: '收藏配方與品飲筆記' },
      { href: '/achievements',  icon: '🏅', label: '成就徽章', desc: '解鎖挑戰與里程碑' },
      { href: '/shopping-list', icon: '🛒', label: '購物清單', desc: '缺少的材料一次帶走' },
      { href: '/discover',      icon: '🌍', label: '公開目錄', desc: '瀏覽並追蹤其他創作者' },
    ],
  },
  {
    title: '實用工具',
    titleEn: 'TOOLS',
    color: 'text-neon-purple',
    items: [
      { href: '/batch',              icon: '🧮', label: '批次換算', desc: '多人份量自動換算' },
      { href: '/party',              icon: '🎉', label: '派對規劃', desc: '多款酒的總用量與採購' },
      { href: '/tools/abv',          icon: '📐', label: 'ABV 計算', desc: '酒精濃度即時計算' },
      { href: '/tools/cost',         icon: '💰', label: '成本計算', desc: '每杯成本精算' },
      { href: '/tools/convert',      icon: '🌡️', label: '單位換算', desc: 'oz・ml・cl 互轉' },
      { href: '/tools/dilution',     icon: '🔬', label: '稀釋模擬器', desc: 'ABV 與溫度即時模擬' },
      { href: '/tools/nutrition',    icon: '📊', label: '營養計算', desc: '卡路里與糖分計算' },
    ],
  },
  {
    title: '知識學院',
    titleEn: 'ACADEMY',
    color: 'text-green-400',
    items: [
      { href: '/academy',              icon: '🎓', label: '調酒學院', desc: '系統化知識體系' },
      { href: '/academy/wine',         icon: '🍷', label: '葡萄酒百科', desc: '產區・品種・年份' },
      { href: '/academy/spirits',      icon: '🥃', label: '烈酒百科', desc: '蒸餾・陳年・風味' },
      { href: '/academy/techniques',   icon: '📐', label: '技法圖解', desc: '10 種調酒手法' },
      { href: '/academy/molecular',    icon: '🧪', label: '分子調酒', desc: '球化・煙燻・泡沫' },
      { href: '/academy/ice',          icon: '🧊', label: '冰塊百科', desc: '冰的藝術與科學' },
      { href: '/academy/glassware',    icon: '🥂', label: '杯型百科', desc: '16 種經典杯型' },
      { href: '/academy/garnish',      icon: '🎨', label: '裝飾藝術', desc: '20 種裝飾技法' },
      { href: '/academy/flair',        icon: '🎪', label: '花式調酒', desc: '10 種表演動作' },
      { href: '/academy/sake',         icon: '🍶', label: '清酒百科', desc: '日本千年釀造智慧' },
      { href: '/academy/infusions',    icon: '🧪', label: '浸泡酒工坊', desc: '15 款自製配方' },
      { href: '/academy/temperature',  icon: '🌡️', label: '溫度指南', desc: '最佳服務溫度' },
      { href: '/academy/hangover',     icon: '💊', label: '宿醉指南', desc: '科學預防與迷思' },
    ],
  },
  {
    title: '探索發現',
    titleEn: 'EXPLORE',
    color: 'text-rose-400',
    items: [
      { href: '/flavor-wheel',  icon: '🎡', label: '互動風味輪', desc: '視覺化探索風味' },
      { href: '/world-map',     icon: '🗺️', label: '產地地圖', desc: '世界產區風土探索' },
      { href: '/history',       icon: '📜', label: '歷史時間軸', desc: '數千年調酒文明' },
      { href: '/hall-of-fame',  icon: '🏆', label: '名人堂', desc: '15 位傳奇調酒師' },
      { href: '/famous-bars',   icon: '🏪', label: '經典酒吧', desc: '20 間世界傳奇酒吧' },
      { href: '/quiz',          icon: '❓', label: '知識測驗', desc: '40 題挑戰你的實力' },
      { href: '/personality',  icon: '🎭', label: '調酒人格', desc: '發現你的風格' },
      { href: '/glossary',      icon: '💬', label: '術語辭典', desc: '150+ 中英日對照術語' },
    ],
  },
]

/* ── Mega Menu Panel ────────────────────────────────────── */
function MegaMenu({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [isOpen, onClose])

  useEffect(() => {
    if (!isOpen) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    /*
      巨型選單沒有高度上限時會直接長到視窗外。它是 absolute、錨定在
      fixed 的 navbar 底下，捲動頁面只會捲到背後的內容，選單本身不動，
      因此超出視窗的那幾列（浸泡酒工坊、溫度指南、宿醉指南、API Docs、
      Status）在筆電高度下永遠點不到。改為限制高度並讓選單自己捲動。
    */
    <div ref={ref}
         className="absolute top-full left-0 right-0 z-[60] border-b border-charcoal-700
                    bg-bg-primary shadow-2xl animate-fade-in
                    max-h-[calc(100vh-4rem)] overflow-y-auto overscroll-contain"
         style={{ backgroundColor: 'var(--color-bg-secondary, #111118)' }}>
      <div className="max-w-7xl mx-auto px-8 py-8">
        <div className="grid grid-cols-5 gap-6">
          {MEGA_COLUMNS.map(col => (
            <div key={col.titleEn}>
              <h3 className={`font-mono text-[10px] tracking-[0.3em] uppercase mb-4 ${col.color}`}>
                {col.title}
                <span className="text-charcoal-600 ml-1.5">{col.titleEn}</span>
              </h3>
              <ul className="space-y-1">
                {col.items.map(item => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className="group flex items-start gap-3 px-3 py-2.5 -mx-3 rounded-lg
                                 hover:bg-bg-tertiary transition-all duration-200"
                    >
                      <span className="text-lg mt-0.5 shrink-0 group-hover:scale-110 transition-transform">
                        {item.icon}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm text-text-warm group-hover:text-neon-amber transition-colors font-medium">
                          {item.label}
                        </p>
                        <p className="text-xs text-charcoal-500 group-hover:text-text-muted transition-colors truncate">
                          {item.desc}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-6 pt-5 border-t border-charcoal-700/50 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* /docs 與 /health 由後端提供，靜態版沒有這兩頁 */}
            {!IS_STATIC && (
              <>
                <a href="/docs" target="_blank" rel="noopener noreferrer"
                   className="font-mono text-[11px] text-charcoal-500 hover:text-neon-cyan transition-colors tracking-wider">
                  📖 API Docs ↗
                </a>
                <a href="/health"
                   className="font-mono text-[11px] text-charcoal-500 hover:text-green-400 transition-colors tracking-wider">
                  💚 Status
                </a>
              </>
            )}
          </div>
          <p className="font-mono text-[10px] text-charcoal-600 tracking-widest">
            MIXMASTER v{APP_VERSION}
          </p>
        </div>
      </div>
    </div>
  )
}

/* ── Mobile Menu ────────────────────────────────────────── */
function MobileMenu({
  isOpen,
  onClose,
  onSearch,
  onPref,
}: {
  isOpen: boolean
  onClose: () => void
  onSearch: () => void
  onPref: () => void
}) {
  const { theme, toggleTheme } = useTheme()
  const { locale, setLocale, t } = useI18n()
  const { user } = useAuth()
  if (!isOpen) return null

  return (
    <div className="lg:hidden border-b border-charcoal-800 animate-fade-in max-h-[80vh] overflow-y-auto"
         style={{ backgroundColor: 'var(--color-bg-secondary, #111118)' }}>
      {/* Search */}
      <button
        onClick={() => { onSearch(); onClose() }}
        className="w-full flex items-center gap-3 px-6 py-4 font-mono text-sm
                   text-text-secondary hover:text-neon-cyan hover:bg-bg-tertiary
                   transition-colors border-b border-charcoal-800 text-left"
      >
        <span>🔍</span> 搜尋配方…
      </button>

      {/* Grouped sections */}
      {MEGA_COLUMNS.map(col => (
        <div key={col.titleEn}>
          <p className={`px-6 pt-4 pb-1 font-mono text-[10px] tracking-[0.25em] uppercase ${col.color}`}>
            {col.title} <span className="text-charcoal-600">{col.titleEn}</span>
          </p>
          {col.items.map(item => (
            /* 用戶端換頁不會重新載入導覽列，選單必須自己關閉 */
            <Link key={item.href} href={item.href} onClick={onClose}
               className="flex items-center gap-3 px-6 py-3 text-sm text-text-secondary
                          hover:text-neon-amber hover:bg-bg-tertiary transition-colors">
              <span className="text-base">{item.icon}</span>
              <span className="flex-1">{item.label}</span>
              <span className="text-[10px] text-charcoal-600 tracking-wider">{item.desc}</span>
            </Link>
          ))}
        </div>
      ))}

      {/* Utilities */}
      <div className="border-t border-charcoal-700 mt-2">
        <button onClick={() => { onPref(); onClose() }}
                className="w-full flex items-center gap-3 px-6 py-3.5 text-sm text-text-secondary
                           hover:text-neon-amber hover:bg-bg-tertiary transition-colors text-left">
          <span>🎯</span> 風味偏好設定
        </button>
        <button onClick={toggleTheme}
                className="w-full flex items-center gap-3 px-6 py-3.5 text-sm text-text-secondary
                           hover:text-neon-amber hover:bg-bg-tertiary transition-colors text-left">
          <span>{theme === 'dark' ? '☀️' : '🌙'}</span>
          {theme === 'dark' ? '切換淺色模式' : '切換深色模式'}
        </button>
        <Link href="/account" onClick={onClose}
              className="flex items-center gap-3 px-6 py-3.5 text-sm text-text-secondary
                         hover:text-neon-amber hover:bg-bg-tertiary transition-colors">
          <span>👤</span> {user ? `帳號：${user.displayName || user.email}` : '登入'}
        </Link>
        <div role="group" aria-label={t('lang_switch')}
             className="flex flex-wrap items-center gap-2 px-6 py-3.5 text-sm text-text-secondary">
          <span className="mr-1">🌐</span>
          {LOCALES.map(l => (
            <button key={l} onClick={() => setLocale(l)} aria-pressed={l === locale}
                    className={`px-3 py-2 border rounded-sm text-xs transition-colors
                      ${l === locale
                        ? 'border-neon-amber text-neon-amber'
                        : 'border-charcoal-700 hover:border-neon-amber hover:text-neon-amber'}`}>
              {LOCALE_META[l].labelNative}
            </button>
          ))}
        </div>
        {!IS_STATIC && (
          <a href="/docs" target="_blank" rel="noopener noreferrer"
             className="flex items-center gap-3 px-6 py-3.5 text-sm text-text-secondary
                        hover:text-neon-cyan hover:bg-bg-tertiary transition-colors">
            <span>📖</span> API 文件 ↗
          </a>
        )}
      </div>
    </div>
  )
}

/* ── Main Navbar ────────────────────────────────────────── */
export default function Navbar() {
  const { theme, toggleTheme } = useTheme()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [megaOpen, setMegaOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [prefOpen, setPrefOpen] = useState(false)

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-charcoal-800"
           style={{ backgroundColor: 'var(--color-bg-secondary, #111118)' }}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <span className="text-2xl group-hover:animate-pulse">🍹</span>
            <span className="font-display text-lg text-neon-amber text-neon-glow-amber tracking-wider">
              MixMaster
            </span>
            <span className="hidden sm:inline lg:hidden xl:inline font-mono text-[10px] text-charcoal-600 tracking-widest">
              v{APP_VERSION}
            </span>
          </Link>

          {/*
            Desktop Nav — clean row with key links + mega trigger
            這一列約需 1000px；平板直向放不下時右側的主題、語言、登入會被
            推出畫面，而 fixed 的導覽列無法橫向捲動，因此 lg 以下改用 ☰ 選單。
          */}
          <div className="hidden lg:flex items-center gap-0.5 whitespace-nowrap">
            {/* Primary quick links */}
            {[
              { href: '/engine',  icon: '🧪', en: 'ENGINE' },
              { href: '/recipes', icon: '📚', en: 'RECIPES' },
              { href: '/my-bar',  icon: '🍸', en: 'MY BAR' },
              { href: '/academy', icon: '🎓', en: 'ACADEMY' },
            ].map(link => (
              <Link key={link.href} href={link.href}
                 className="px-2 xl:px-3 py-2 font-mono text-[11px] tracking-[0.15em] text-charcoal-500
                            hover:text-neon-amber transition-colors duration-200 uppercase">
                <span className="mr-1">{link.icon}</span>{link.en}
              </Link>
            ))}

            {/* Divider */}
            <div className="w-px h-5 bg-charcoal-700 mx-1" />

            {/* Mega menu trigger */}
            <button
              onClick={() => setMegaOpen(v => !v)}
              className={`px-2 xl:px-3 py-2 font-mono text-[11px] tracking-[0.15em] uppercase transition-all duration-200
                flex items-center gap-1.5 rounded-md
                ${megaOpen
                  ? 'text-neon-amber bg-neon-amber/10'
                  : 'text-charcoal-500 hover:text-neon-amber hover:bg-bg-tertiary'
                }`}
            >
              <span className="grid grid-cols-2 gap-[2px] w-3 h-3">
                <span className={`w-[5px] h-[5px] rounded-[1px] ${megaOpen ? 'bg-neon-amber' : 'bg-charcoal-500'}`} />
                <span className={`w-[5px] h-[5px] rounded-[1px] ${megaOpen ? 'bg-neon-amber' : 'bg-charcoal-500'}`} />
                <span className={`w-[5px] h-[5px] rounded-[1px] ${megaOpen ? 'bg-neon-amber' : 'bg-charcoal-500'}`} />
                <span className={`w-[5px] h-[5px] rounded-[1px] ${megaOpen ? 'bg-neon-amber' : 'bg-charcoal-500'}`} />
              </span>
              全部功能
            </button>

            {/* Divider */}
            <div className="w-px h-5 bg-charcoal-700 mx-1" />

            {/* Utility buttons */}
            <button
              onClick={() => setPrefOpen(true)}
              className="px-2 py-2 text-charcoal-500 hover:text-neon-amber transition-colors"
              title="風味偏好設定"
            >
              🎯
            </button>
            <button
              onClick={() => setSearchOpen(true)}
              className="px-2 py-2 text-charcoal-500 hover:text-neon-cyan transition-colors"
              title="搜尋"
            >
              🔍
            </button>

            <XPBar />

            <button
              onClick={toggleTheme}
              className="px-2 py-2 text-charcoal-500 hover:text-neon-amber transition-colors"
              title={theme === 'dark' ? '切換淺色模式' : '切換深色模式'}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>

            <LanguageSwitcher />

            <AccountLink />

            {!IS_STATIC && (
              <a href="/docs" target="_blank" rel="noopener noreferrer"
                 className="hidden xl:inline-block ml-1 px-2.5 py-1 border border-charcoal-700 font-mono text-[10px]
                            text-charcoal-500 hover:border-neon-cyan hover:text-neon-cyan
                            transition-colors tracking-widest rounded-sm">
                API ↗
              </a>
            )}
          </div>

          {/* Mobile Toggle */}
          <button onClick={() => setMobileOpen(!mobileOpen)}
                  className="lg:hidden text-charcoal-500 hover:text-neon-amber p-2 text-lg">
            {mobileOpen ? '✕' : '☰'}
          </button>
        </div>

        {/* Desktop Mega Menu */}
        <MegaMenu isOpen={megaOpen} onClose={() => setMegaOpen(false)} />

        {/* Mobile Menu */}
        <MobileMenu
          isOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
          onSearch={() => setSearchOpen(true)}
          onPref={() => setPrefOpen(true)}
        />
      </nav>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <FlavorPreference isOpen={prefOpen} onClose={() => setPrefOpen(false)} />
    </>
  )
}
