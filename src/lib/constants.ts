export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '')

/** Не прод-домен (localhost) или задан NOINDEX=1: закрываем сайт от индексации (стейджинг). */
export const NOINDEX_SITE = /localhost|127\.0\.0\.1/.test(SITE_URL) || process.env.NOINDEX === '1'

export const LEVELS = [
  { label: 'Начальная школа (1–4 класс)', value: '1-4-klass' },
  { label: 'Школьная программа 5–9', value: '5-9-klass' },
  { label: 'Школьная программа 10–11', value: '10-11-klass' },
  { label: 'ОГЭ', value: 'oge' },
  { label: 'ЕГЭ', value: 'ege' },
  { label: 'ЕГЭ профильный', value: 'ege-profil' },
  { label: 'ЕГЭ базовый', value: 'ege-baza' },
] as const

export const FORMATS = [
  { label: 'Группа', value: 'group' },
  { label: 'Индивидуально', value: 'individual' },
  { label: 'Онлайн', value: 'online' },
] as const

export const DAYS = [
  { label: 'Понедельник', value: 'mon' },
  { label: 'Вторник', value: 'tue' },
  { label: 'Среда', value: 'wed' },
  { label: 'Четверг', value: 'thu' },
  { label: 'Пятница', value: 'fri' },
  { label: 'Суббота', value: 'sat' },
  { label: 'Воскресенье', value: 'sun' },
] as const

export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/
export const PHONE_RE = /^\+7\d{10}$/

/** Любая запись российского номера («8 (986) 734-62-59», +79867346259) в +7XXXXXXXXXX; null для заглушек и мусора. */
export const phoneE164 = (phone?: string | null): string | null => {
  if (!phone || /\[[^\]]*\]/.test(phone)) return null
  let d = phone.replace(/\D/g, '')
  if (d.length === 11 && (d[0] === '7' || d[0] === '8')) d = d.slice(1)
  return d.length === 10 ? `+7${d}` : null
}
export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

export const PRICE_UNITS = [
  { label: 'За занятие', value: 'lesson' },
  { label: 'В месяц', value: 'month' },
  { label: 'За курс', value: 'course' },
] as const

/** Подпись единицы цены: «за занятие», «в месяц», «за курс». */
export const priceUnitLabel = (v?: string | null): string =>
  ({ lesson: 'за занятие', month: 'в месяц', course: 'за курс' })[(v ?? 'lesson') as 'lesson'] ?? 'за занятие'

export const POST_CATEGORIES = [
  { value: 'ege', label: 'ЕГЭ' },
  { value: 'oge', label: 'ОГЭ' },
  { value: 'school', label: 'Школа' },
  { value: 'parents', label: 'Родителям' },
  { value: 'news', label: 'Новости' },
] as const
export const postCategoryLabel = (v?: string | null) => POST_CATEGORIES.find((c) => c.value === v)?.label ?? ''

export const FAQ_CATEGORIES = [
  { value: 'booking', label: 'Запись и пробное занятие' },
  { value: 'payment', label: 'Оплата и документы' },
  { value: 'lessons', label: 'Занятия' },
  { value: 'online', label: 'Онлайн-формат' },
  { value: 'other', label: 'Другое' },
] as const

export const PAGE_SIZE = 12

/** «5 марта 2026» (часовой пояс школы). */
export const formatDate = (iso?: string | null): string =>
  iso ? new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Moscow' }) : ''

/** Латинское написание названия школы (schema.org alternateName). */
export const LATIN_NAME = 'Kairoom'
