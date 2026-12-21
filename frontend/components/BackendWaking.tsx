'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

const RETRY_MS = 5_000

/**
 * 後端沒有回應時的等候畫面。
 *
 * 免費方案的後端閒置後會休眠，喚醒約需一分鐘。這段期間連不上
 * 不代表內容不存在，顯示 404 會讓人以為連結失效而離開。
 */
export default function BackendWaking() {
  const router = useRouter()

  useEffect(() => {
    const timer = setInterval(() => router.refresh(), RETRY_MS)
    return () => clearInterval(timer)
  }, [router])

  return (
    <main className="min-h-screen px-6 py-16 max-w-lg mx-auto" role="status">
      <div className="glass-card p-8 text-center">
        <p className="text-3xl mb-4 animate-pulse">🍸</p>
        <h1 className="font-display text-2xl text-text-warm mb-3">伺服器正在啟動</h1>
        <p className="text-text-secondary text-sm leading-relaxed">
          閒置一段時間後需要約一分鐘準備，完成後會自動顯示，不必重新整理。
        </p>
      </div>
    </main>
  )
}
