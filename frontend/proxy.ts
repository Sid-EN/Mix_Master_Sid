import { NextResponse, type NextRequest } from 'next/server'

/**
 * 轉送 API 請求時，告訴後端真正的使用者是誰。
 *
 * /api/v1 由 next.config.js 的 rewrites 轉給後端，後端看到的連線來源是
 * 前端主機而非使用者，速率限制會把所有人算成同一個。
 *
 * 後端網址是公開的，任何人都能直接連上並自稱是別的 IP，藉此繞過限制，
 * 因此附上只有兩端知道的 PROXY_SECRET，後端核對後才採信（backend/rate_limit.py）。
 */
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers)
  // 使用者自己帶來的同名標頭一律不算數
  headers.delete('x-client-ip')
  headers.delete('x-proxy-secret')

  const secret = process.env.PROXY_SECRET
  // 由 Vercel 寫入，使用者無法偽造
  const ip = request.headers.get('x-real-ip')
  if (secret && ip) {
    headers.set('x-client-ip', ip)
    headers.set('x-proxy-secret', secret)
  }
  return NextResponse.next({ request: { headers } })
}

export const config = { matcher: '/api/v1/:path*' }
