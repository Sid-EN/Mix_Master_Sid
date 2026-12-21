'use client'

import { useEffect } from 'react'
import { IS_STATIC } from '@/lib/staticMode'

/**
 * 進站時先喚醒後端。
 *
 * 配方與學院不需要後端，使用者可以先瀏覽；等到要登入或同步時，
 * 休眠的後端多半已經醒來。結果不重要，失敗也不需要處理。
 */
export default function BackendWarmup() {
  useEffect(() => {
    if (!IS_STATIC) fetch('/health', { cache: 'no-store' }).catch(() => undefined)
  }, [])
  return null
}
