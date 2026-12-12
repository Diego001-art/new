import { getPayloadClient } from './payload'
import type { SiteSetting } from '../payload-types'
import { phoneE164 } from './constants'

export const isDev = process.env.NODE_ENV !== 'production'

/** Значение-заглушка вида «[Цена]». */
export const isTodo = (v?: string | null): boolean => !v || /\[[^\]]*\]/.test(v)

export const getSettings = async (): Promise<SiteSetting> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'site-settings' })
}

/** Реальные ссылки; для заглушек в dev подставляется фиктивный адрес (чтобы проверить вёрстку), в prod ссылки нет. */
const devFallback = <T,>(v: T): T | null => (isDev ? v : null)

/** «+7 986 734-62-59» для разметки schema.org. */
export const phoneIntl = (phone?: string | null): string | null => {
  const p = phoneE164(phone)
  return p ? `+7 ${p.slice(2, 5)} ${p.slice(5, 8)}-${p.slice(8, 10)}-${p.slice(10, 12)}` : null
}

/** Форма заявки включена в настройках (по умолчанию нет: сайт без сервера показывает телефон и мессенджеры). */
export const leadFormOn = (s: SiteSetting): boolean => s.leadFormEnabled === true

export const telHref = (phone?: string | null): string | null => {
  const p = phoneE164(phone)
  return p ? `tel:${p}` : devFallback('tel:+70000000000')
}

export const whatsappHref = (v?: string | null): string | null => {
  if (!v || isTodo(v)) return devFallback('https://wa.me/70000000000')
  if (/^https?:\/\//.test(v)) return v
  const d = v.replace(/\D/g, '')
  return d ? `https://wa.me/${d}` : null
}

export const telegramHref = (v?: string | null): string | null => {
  if (!v || isTodo(v)) return devFallback('https://t.me/example')
  if (/^https?:\/\//.test(v)) return v
  if (/^\+?[\d\s()-]{10,}$/.test(v)) return `https://t.me/+${v.replace(/\D/g, '')}`
  return `https://t.me/${v.replace(/^@/, '')}`
}

/** MAX: ссылки по номеру телефона нет, только по профилю (https://max.ru/u/…). */
export const maxHref = (v?: string | null): string | null => (v && !isTodo(v) && /^https:\/\/\S+$/.test(v) ? v : null)

export type Messenger = { key: 'whatsapp' | 'telegram' | 'max'; label: string; href: string; goal: string }

/** Мессенджеры с заполненными ссылками (MAX только если ссылка задана). */
export const getMessengers = (s: SiteSetting): Messenger[] => {
  const wa = whatsappHref(s.whatsapp)
  const tg = telegramHref(s.telegram)
  const mx = maxHref(s.maxUrl)
  return [
    ...(wa ? [{ key: 'whatsapp' as const, label: 'WhatsApp', href: wa, goal: 'click_whatsapp' }] : []),
    ...(tg ? [{ key: 'telegram' as const, label: 'Telegram', href: tg, goal: 'click_telegram' }] : []),
    ...(mx ? [{ key: 'max' as const, label: 'MAX', href: mx, goal: 'click_max' }] : []),
  ]
}

const DAY_ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const
const DAY_SHORT: Record<string, string> = { mon: 'Пн', tue: 'Вт', wed: 'Ср', thu: 'Чт', fri: 'Пт', sat: 'Сб', sun: 'Вс' }

const MONTH_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']

/** «с июля 2025» (если задан месяц) или «с 2025 года». */
export const sinceLabel = (s: SiteSetting): string | null => {
  if (!s.foundedYear) return null
  const m = s.foundedMonth && s.foundedMonth >= 1 && s.foundedMonth <= 12 ? MONTH_GEN[s.foundedMonth - 1] : null
  return m ? `с ${m} ${s.foundedYear}` : `с ${s.foundedYear} года`
}

/** «Пн–Пт 10:00–20:00» из массива workHours; без дней: «с 10:00 до 21:00». */
export const formatHours = (rows: SiteSetting['workHours']): string[] =>
  (rows ?? []).map((r) => {
    const days = DAY_ORDER.filter((d) => r.days?.includes(d))
    if (days.length === 0) return `с ${r.open} до ${r.close}`
    let label = days.map((d) => DAY_SHORT[d]).join(', ')
    if (days.length > 2) {
      const idx = days.map((d) => DAY_ORDER.indexOf(d))
      if (idx.every((n, i) => i === 0 || n === idx[i - 1] + 1)) label = `${DAY_SHORT[days[0]]}–${DAY_SHORT[days[days.length - 1]]}`
    }
    return `${label} ${r.open}–${r.close}`
  })

export const fullAddress = (s: SiteSetting): string =>
  [s.address?.city && `г. ${s.address.city}`, s.address?.street, s.address?.house].filter(Boolean).join(', ')

/** Адрес для поиска на картах: «Краснодар, Бульварное кольцо, 7/1». */
const mapQuery = (s: SiteSetting): string => [s.address?.city, s.address?.street, s.address?.house].filter(Boolean).join(', ')

/** Ссылки Яндекс Карт по адресу (если не заданы вручную в настройках). */
export const yandexMapLinks = (s: SiteSetting) => {
  const q = encodeURIComponent(mapQuery(s))
  return {
    widget: s.yandexMapWidgetUrl || `https://yandex.ru/map-widget/v1/?text=${q}&z=16`,
    open: s.yandexMapUrl || `https://yandex.ru/maps/?text=${q}`,
    route: `https://yandex.ru/maps/?rtext=~${q}`,
  }
}

/** Цифры, которые можно показывать: не заглушка, есть источник и дата проверки. */
export const visibleStats = (s: SiteSetting) =>
  (s.stats ?? []).filter((x) => !x.isPlaceholder && x.source && x.checkedAt && !isTodo(x.value))

/** «редакция 1.0 от 9 декабря 2026» для текста согласия в форме. */
export const consentNote = (s: SiteSetting): string => {
  const v = s.consentDocVersion
  if (!v) return ''
  const d = s.consentDocDate ? new Date(s.consentDocDate).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Moscow' }) : ''
  return `редакция ${v}${d ? ` от ${d}` : ''}`
}

/** Атрибуты для целей Метрики: ловит один делегированный обработчик (YandexMetrika). */
export const GOAL = {
  phone: { 'data-goal': 'click_phone' },
  whatsapp: { 'data-goal': 'click_whatsapp' },
  telegram: { 'data-goal': 'click_telegram' },
  max: { 'data-goal': 'click_max' },
} as const
