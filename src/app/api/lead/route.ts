import { NextResponse } from 'next/server'
import { processLead } from '../../../lib/leads/submit'

/** Запасной вариант без JS: обычная HTML-форма (POST) → 303 на /spasibo. */
export async function POST(req: Request) {
  const fd = await req.formData()
  // без JS поле phone приходит как введено; схема нормализует
  const res = await processLead(fd)
  if (res.ok) return NextResponse.redirect(new URL('/spasibo', req.url), 303)
  const msg = res.error ?? Object.values(res.fieldErrors ?? {}).join('. ')
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  return new NextResponse(
    `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Заявка не отправлена</title><body style="font-family:sans-serif;max-width:480px;margin:40px auto;padding:0 16px"><h1>Заявка не отправлена</h1><p>${esc(msg)}</p><p><a href="javascript:history.back()">Вернуться к форме</a></p></body></html>`,
    { status: 400, headers: { 'content-type': 'text/html; charset=utf-8' } },
  )
}
