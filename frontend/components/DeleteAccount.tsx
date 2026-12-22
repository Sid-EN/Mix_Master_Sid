'use client'

import { useState } from 'react'
import { clientUrl } from '@/lib/api'
import { useAuth } from './AuthContext'
import { userMessage } from '@/lib/errorMessage'

/**
 * 刪除帳號：須再次輸入密碼。
 *
 * 只刪除伺服器上的資料；這台裝置的 localStorage（酒櫃、收藏等）不動，
 * 刪除後回到未登入狀態，資料仍可在本機使用。
 */
export default function DeleteAccount({ onDeleted }: { onDeleted?: () => void }) {
  const { token, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  function cancel() {
    setOpen(false); setPassword(''); setError('')
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(''); setBusy(true)
    try {
      const res = await fetch(clientUrl('/api/v1/auth/delete-account'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ password }),
      })
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))).detail
        throw new Error(typeof d === 'string' ? d : '刪除失敗')
      }
      onDeleted?.()
      // 登出後此元件即卸載，不再更新狀態
      logout()
    } catch (err) {
      setError(userMessage(err, '刪除失敗'))
      setBusy(false)
    }
  }

  return (
    <section className="glass-card p-6 mb-6 border border-red-500/30">
      <h2 className="font-display text-lg text-red-400 mb-3">🗑️ 刪除帳號</h2>
      <p className="text-sm text-text-muted leading-relaxed">
        永久刪除此帳號，以及伺服器上的同步資料、我的配方與版本紀錄、分享連結、
        評分、留言與追蹤，無法復原。這台裝置上的酒櫃與收藏會保留在瀏覽器中。
      </p>

      {!open ? (
        <button type="button" onClick={() => setOpen(true)}
                className="mt-4 px-4 py-2 font-mono text-xs rounded border border-red-500/40
                           text-red-400 hover:bg-red-500/10 transition-colors">
          刪除帳號…
        </button>
      ) : (
        <form onSubmit={submit} className="mt-4 space-y-3">
          <label className="block">
            <span className="font-mono text-xs text-text-muted">輸入密碼以確認</span>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                   autoComplete="current-password"
                   className="mt-1 w-full bg-charcoal-900 border border-red-500/40 rounded px-3 py-2 text-text-warm" />
          </label>
          <div className="flex gap-2">
            <button type="submit" disabled={busy || !password}
                    className="px-4 py-2 font-mono text-xs rounded border border-red-500
                               text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-40">
              {busy ? '處理中…' : '永久刪除帳號'}
            </button>
            <button type="button" onClick={cancel} disabled={busy}
                    className="px-4 py-2 font-mono text-xs rounded border border-charcoal-700
                               text-text-muted hover:border-charcoal-600 transition-colors disabled:opacity-40">
              取消
            </button>
          </div>
        </form>
      )}

      {error && (
        <p role="alert" className="mt-4 font-mono text-xs text-red-400
                                   border border-red-500/40 bg-red-500/10 rounded px-3 py-2">
          {error}
        </p>
      )}
    </section>
  )
}
