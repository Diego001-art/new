import { describe, expect, it } from 'vitest'
import { fieldErrorsOf, makeLeadSchema, normalizePhone, rawLeadFromForm } from './validation'
import { escapeHtml, formatTelegramMessage } from './telegram'
import { RateLimiter } from './rate-limit'
import { parseUtmCookie, pickUtm } from './utm'

describe('normalizePhone', () => {
  it.each([
    ['+7 (918) 123-45-67', '+79181234567'],
    ['8 918 123 45 67', '+79181234567'],
    ['89181234567', '+79181234567'],
    ['9181234567', '+79181234567'],
    ['7-918-123-45-67', '+79181234567'],
  ])('%s -> %s', (raw, out) => expect(normalizePhone(raw)).toBe(out))

  it.each(['', '123', '+7 (918) 123-45', '+1 555 123 45 67', '918123456789'])('отклоняет %j', (raw) => expect(normalizePhone(raw)).toBeNull())
})

describe('lead schema', () => {
  const schema = makeLeadSchema(['matematika/ege-profil'])
  const ok = { name: 'Анна', phone: '8 (918) 123-45-67', course: 'matematika/ege-profil', consent: true }

  it('принимает корректную заявку и нормализует телефон', () => {
    const r = schema.safeParse(ok)
    expect(r.success).toBe(true)
    if (r.success) expect(r.data.phone).toBe('+79181234567')
  })
  it('«консультация» = пустой курс', () => expect(schema.safeParse({ ...ok, course: '' }).success).toBe(true))
  it('имя 2–60 символов', () => {
    expect(schema.safeParse({ ...ok, name: 'А' }).success).toBe(false)
    expect(schema.safeParse({ ...ok, name: 'А'.repeat(61) }).success).toBe(false)
    expect(schema.safeParse({ ...ok, name: ' Ян ' }).success).toBe(true)
  })
  it('курс только из списка', () => {
    const r = schema.safeParse({ ...ok, course: 'hacker/course' })
    expect(r.success).toBe(false)
    if (!r.success) expect(fieldErrorsOf(r.error).course).toBeTruthy()
  })
  it('consent обязателен', () => {
    const r = schema.safeParse({ ...ok, consent: false })
    expect(r.success).toBe(false)
    if (!r.success) expect(fieldErrorsOf(r.error).consent).toMatch(/согласие/)
  })
  it('ошибки привязаны к полям', () => {
    const r = schema.safeParse({ name: '', phone: '12', course: '', consent: false })
    expect(r.success).toBe(false)
    if (!r.success) expect(Object.keys(fieldErrorsOf(r.error)).sort()).toEqual(['consent', 'name', 'phone'])
  })
  it('rawLeadFromForm читает чекбокс', () => {
    const fd = new FormData()
    fd.set('name', 'Анна')
    fd.set('consent', 'on')
    expect(rawLeadFromForm(fd)).toMatchObject({ name: 'Анна', phone: '', consent: true })
  })
})

describe('telegram', () => {
  const base = { course: 'ЕГЭ <профиль>', name: 'Аня & "Ко"', phone: '+79181234567', page: '/kontakty', utm: { utm_source: 'yandex', utm_medium: '' }, at: new Date('2026-12-09T11:05:00Z') }
  it('экранирует HTML', () => {
    expect(escapeHtml('<b>&')).toBe('&lt;b&gt;&amp;')
    const t = formatTelegramMessage(base)
    expect(t).toContain('ЕГЭ &lt;профиль&gt;')
    expect(t).toContain('Аня &amp; "Ко"')
    expect(t).not.toContain('<профиль>')
  })
  it('содержит телефон, страницу, UTM и московское время', () => {
    const t = formatTelegramMessage(base)
    expect(t).toContain('+79181234567')
    expect(t).toContain('/kontakty')
    expect(t).toContain('utm_source=yandex')
    expect(t).not.toContain('utm_medium')
    expect(t).toContain('09.12.2026 14:05')
  })
  it('без UTM пишет «нет»', () => expect(formatTelegramMessage({ ...base, utm: {} })).toContain('<b>UTM:</b> нет'))
})

describe('rate limit', () => {
  it('5 запросов за окно, затем отказ; окно скользит', () => {
    const rl = new RateLimiter(5, 600_000)
    for (let i = 0; i < 5; i++) expect(rl.take('ip', 1000 + i)).toBe(true)
    expect(rl.take('ip', 2000)).toBe(false)
    expect(rl.take('other', 2000)).toBe(true)
    expect(rl.take('ip', 1000 + 600_001)).toBe(true)
  })
  it('вытесняет старейшие ключи при переполнении', () => {
    const rl = new RateLimiter(1, 600_000, 2)
    rl.take('a', 1)
    rl.take('b', 2)
    rl.take('c', 3) // 'a' вытеснен
    expect(rl.take('a', 4)).toBe(true)
  })
})

describe('utm', () => {
  it('собирает метки и разбирает cookie', () => {
    const utm = pickUtm(new URLSearchParams('utm_source=ya&yclid=1&foo=2'))
    expect(utm).toEqual({ utm_source: 'ya', yclid: '1' })
    expect(parseUtmCookie(encodeURIComponent(JSON.stringify(utm)))).toEqual(utm)
    expect(parseUtmCookie('%%%')).toEqual({})
  })
})
