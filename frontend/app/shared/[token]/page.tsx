import Link from 'next/link'
import { notFound } from 'next/navigation'
import { serverUrl, fetchWithTimeout, CONTENT_TIMEOUT_MS } from '../../../lib/api'
import BackendWaking from '../../../components/BackendWaking'
import RecipeCommunity from '../../../components/RecipeCommunity'
import PrintButton from '../../../components/PrintButton'
import { glassLabel } from '../../../lib/glass'
import { formatAmount } from '../../../lib/units'

/**
 * 公開分享頁：憑不可猜測的權杖檢視，無需登入。撤銷後即回 404。
 *
 * 只有後端明確回答「沒有這份配方」才算不存在；連不上或逾時回傳 'unavailable'。
 */
async function getShared(token: string) {
  try {
    const res = await fetchWithTimeout(serverUrl(`/api/v1/recipes/shared/${token}`), CONTENT_TIMEOUT_MS, { cache: 'no-store' })
    if (res.status === 404) return null
    return res.ok ? await res.json() : 'unavailable'
  } catch {
    return 'unavailable'
  }
}
export default async function SharedRecipePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const r = await getShared(token)
  if (!r) notFound()
  if (r === 'unavailable') return <BackendWaking />

  const ingredients = r.ingredients ?? []
  const steps = r.steps ?? []

  return (
    <main className="min-h-screen px-4 md:px-8 py-12 max-w-3xl mx-auto">
      <p className="font-mono text-[10px] text-charcoal-600 tracking-widest mb-6">
        SHARED RECIPE · 由使用者分享
      </p>

      <h1 className="font-display text-4xl md:text-5xl text-text-warm mb-1">{r.nameZh}</h1>
      {r.nameEn && <p className="text-text-muted mb-6">{r.nameEn}</p>}

      <div className="flex flex-wrap gap-3 mb-8 font-mono text-xs text-text-muted">
        <span className="px-2 py-1 border border-charcoal-700 rounded-sm">{r.method}</span>
        <span className="px-2 py-1 border border-charcoal-700 rounded-sm">{glassLabel(r.glassType)}</span>
        {typeof r.balanceScore === 'number' && (
          <span className="px-2 py-1 border border-neon-amber/50 text-neon-amber rounded-sm">
            {r.grade} {r.balanceScore}
          </span>
        )}
      </div>

      {r.descriptionZh && (
        <section className="glass-card p-6 mb-8">
          <p className="text-text-secondary leading-relaxed">{r.descriptionZh}</p>
        </section>
      )}

      <section className="glass-card p-6 mb-8">
        <h2 className="font-display text-xl text-neon-amber mb-4">🧪 材料</h2>
        <ul className="space-y-2">
          {ingredients.map((ing: any, i: number) => (
            <li key={i} className="flex justify-between border-b border-charcoal-800 pb-2">
              <span className="text-text-warm text-sm">{ing.nameZh || ing.name || ing.slug}</span>
              <span className="font-mono text-xs text-text-muted">{formatAmount(ing.amount, ing.unit, ing.isOptional)}</span>
            </li>
          ))}
        </ul>
      </section>

      {steps.length > 0 && (
        <section className="glass-card p-6 mb-8">
          <h2 className="font-display text-xl text-neon-amber mb-4">📋 步驟</h2>
          <ol className="space-y-3 list-decimal list-inside text-text-secondary text-sm">
            {steps.map((s: string, i: number) => <li key={i}>{s}</li>)}
          </ol>
        </section>
      )}

      {r.garnish && (
        <p className="font-mono text-xs text-text-muted mb-8">🍋 裝飾：{r.garnish}</p>
      )}

      <div className="mb-8">
        <PrintButton />
      </div>

      {/* 社群互動在紙本上沒有意義 */}
      <div className="no-print">
        <RecipeCommunity shareToken={token} />
      </div>

      <Link href="/recipes" className="font-mono text-xs text-neon-amber hover:underline">
        瀏覽 MixMaster 配方庫 →
      </Link>
      <div className="h-16" />
    </main>
  )
}
