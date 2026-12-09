import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { UTM_COOKIE, pickUtm } from './lib/leads/utm'

/**
 * При первом заходе с utm_* / yclid запоминаем метки в httpOnly-cookie на 30 дней
 * (читает серверное действие при отправке заявки). Уже сохранённые метки не перезаписываются.
 */
export function proxy(req: NextRequest) {
  const res = NextResponse.next()
  if (req.cookies.has(UTM_COOKIE)) return res
  const utm = pickUtm(req.nextUrl.searchParams)
  if (Object.keys(utm).length === 0) return res
  let referrer = ''
  try {
    const ref = req.headers.get('referer')
    if (ref && new URL(ref).host !== req.nextUrl.host) referrer = new URL(ref).origin
  } catch {}
  res.cookies.set(UTM_COOKIE, encodeURIComponent(JSON.stringify({ ...utm, ...(referrer && { referrer }) })), {
    maxAge: 30 * 24 * 3600,
    path: '/',
    sameSite: 'lax',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
  })
  return res
}

export const config = {
  matcher: ['/((?!api|admin|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
}
