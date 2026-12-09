import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { normalizePath } from './lib/paths'
import { UTM_COOKIE, pickUtm } from './lib/leads/utm'

type Rule = { to: string; status: 301 | 302 }

/** Кэш карты редиректов из коллекции redirects в памяти процесса; обновляется раз в 60 с. */
const TTL = 60_000
let cache: { at: number; map: Record<string, Rule> } | null = null
let inflight: Promise<void> | null = null

async function refresh(port: string) {
  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/redirects-map`, {
      signal: AbortSignal.timeout(1500),
      cache: 'no-store',
    })
    if (res.ok) cache = { at: Date.now(), map: (await res.json()) as Record<string, Rule> }
    else if (cache) cache.at = Date.now() // оставляем прошлую карту и не долбим БД
  } catch {
    if (cache) cache.at = Date.now()
  } finally {
    inflight = null
  }
}

async function redirectMap(port: string): Promise<Record<string, Rule>> {
  const stale = !cache || Date.now() - cache.at > TTL
  if (stale) {
    inflight ??= refresh(port)
    // первый запрос ждёт карту, остальные отдают прошлую и обновляют в фоне
    if (!cache) await inflight
  }
  return cache?.map ?? {}
}

/**
 * 301 на каноничный URL (регистр, слэш), редиректы из коллекции redirects (один шаг),
 * а при первом заходе с utm_* / yclid запоминаем метки в httpOnly-cookie на 30 дней
 * (читает серверное действие при отправке заявки). Редиректов на обычных страницах нет.
 */
export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl
  let canonical = normalizePath(pathname)
  let status: 301 | 302 = 301
  const rule = (await redirectMap(process.env.PORT || req.nextUrl.port || '3000'))[canonical]
  if (rule) {
    canonical = rule.to
    status = rule.status
  }
  if (canonical !== pathname) {
    // new URL, а не nextUrl.clone(): клон сам возвращает слэш на конце
    const url = new URL(canonical, req.nextUrl.origin)
    if (!url.search) url.search = search
    return NextResponse.redirect(url, status)
  }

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
