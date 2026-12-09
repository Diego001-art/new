import { createHash } from 'node:crypto'
import { after } from 'next/server'
import { cookies, headers } from 'next/headers'
import { getPayloadClient } from '../payload'
import { getAllCourses } from '../catalog'
import { getSettings } from '../site'
import { leadLimiter } from './rate-limit'
import { UTM_COOKIE, parseUtmCookie } from './utm'
import { fieldErrorsOf, makeLeadSchema, rawLeadFromForm, type FieldErrors } from './validation'
import { formatTelegramMessage, sendTelegram, type LeadNotice } from './telegram'
import { sendLeadEmail, smtpFromEnv } from './email'
import { maskPhoneForLog } from './format'

export type LeadResult = { ok: true } | { ok: false; error?: string; fieldErrors?: FieldErrors }

const MIN_FILL_MS = 3000
const GENERIC_ERROR = 'Не удалось отправить заявку. Позвоните нам или попробуйте позже.'

const clientIp = (h: Headers): string =>
  h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown'

const hashIp = (ip: string) =>
  createHash('sha256')
    .update(`${process.env.PAYLOAD_SECRET ?? ''}:${ip}`)
    .digest('hex')
    .slice(0, 32)

const safePath = (v: FormDataEntryValue | null): string => {
  const p = typeof v === 'string' ? v.split(/[?#]/)[0] : ''
  return /^\/[a-z0-9/_-]*$/.test(p) && p.length <= 200 ? p : '/'
}

const errText = (e: unknown) => (e instanceof Error ? e.message : String(e)).slice(0, 250)

/**
 * Приём заявки: honeypot, min-time, rate limit, валидация, запись в Leads; уведомления уходят после ответа.
 * Общий код для server action и для запасного POST /api/lead (форма без JS).
 */
export async function processLead(fd: FormData): Promise<LeadResult> {
  const h = await headers()
  const ip = clientIp(h)

  // 1. honeypot: боту отвечаем «успех», ничего не сохраняем
  if (String(fd.get('website') ?? '').trim()) return { ok: true }

  // 2. rate limit
  if (!leadLimiter.take(ip)) return { ok: false, error: 'Слишком много заявок с вашего адреса. Попробуйте позже или позвоните нам.' }

  // 3. минимальное время заполнения (поле ft ставит клиентский код; без JS поля нет, форма уходит через /api/lead)
  const ft = fd.get('ft')
  if (ft !== null && ft !== '') {
    const ms = Number(ft)
    if (!Number.isFinite(ms) || ms < MIN_FILL_MS) return { ok: false, error: 'Форма отправлена слишком быстро. Нажмите кнопку ещё раз.' }
  }

  // 4. валидация
  const courses = await getAllCourses()
  const byKey = new Map(
    courses.map((c) => {
      const subj = c.subject && typeof c.subject === 'object' ? c.subject : null
      return [subj ? `${subj.slug}/${c.slug}` : c.slug, c] as const
    }),
  )
  const parsed = makeLeadSchema([...byKey.keys()]).safeParse(rawLeadFromForm(fd))
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) }
  const { name, phone, course: courseKey } = parsed.data
  const course = courseKey ? byKey.get(courseKey) : undefined

  // 5. запись в БД
  const settings = await getSettings()
  const utmRaw = parseUtmCookie((await cookies()).get(UTM_COOKIE)?.value)
  const page = safePath(fd.get('page'))
  const now = new Date()
  const retention = settings.leadsRetentionDays ?? 365
  let id: number
  try {
    const payload = await getPayloadClient()
    const lead = await payload.create({
      collection: 'leads',
      data: {
        name,
        phone,
        course: course?.id,
        subjectFree: course ? undefined : 'Консультация (курс не выбран)',
        sourcePage: page,
        consent: {
          accepted: true,
          acceptedAt: now.toISOString(),
          consentVersion: settings.consentDocVersion || '1.0',
          ip: hashIp(ip),
          userAgent: (h.get('user-agent') ?? '').slice(0, 200),
        },
        utm: {
          source: utmRaw.utm_source,
          medium: utmRaw.utm_medium,
          campaign: utmRaw.utm_campaign,
          term: utmRaw.utm_term,
          content: utmRaw.utm_content,
          yclid: utmRaw.yclid,
          referrer: utmRaw.referrer,
        },
        deleteAfter: new Date(now.getTime() + retention * 86_400_000).toISOString(),
        status: 'new' as const,
      },
    })
    id = lead.id
  } catch (e) {
    console.error('[lead] save failed:', errText(e))
    return { ok: false, error: GENERIC_ERROR }
  }

  // 6. уведомления параллельно, после ответа пользователю; сбой не теряет заявку
  const notice: LeadNotice = {
    course: course?.title ?? 'Консультация (курс не выбран)',
    name,
    phone,
    page,
    utm: Object.fromEntries(Object.entries(utmRaw).filter(([k]) => k !== 'referrer')) as Record<string, string>,
    at: now,
  }
  after(() => notifyLead(id, notice))
  return { ok: true }
}

type Delivery = { status: 'ok' | 'failed' | 'skipped'; error?: string }

export async function deliverTelegram(notice: LeadNotice, env = process.env): Promise<Delivery> {
  const token = env.TELEGRAM_BOT_TOKEN
  const chat = env.TELEGRAM_CHAT_ID
  if (!token || !chat) {
    console.warn('[lead] Telegram пропущен: не заданы TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID')
    return { status: 'skipped' }
  }
  try {
    await sendTelegram(token, chat, formatTelegramMessage(notice))
    return { status: 'ok' }
  } catch (e) {
    // токен из текста ошибки убираем (он может попасть в URL при сетевой ошибке)
    return { status: 'failed', error: errText(e).split(token).join('***') }
  }
}

export async function deliverEmail(notice: LeadNotice, env = process.env): Promise<Delivery> {
  const cfg = smtpFromEnv(env)
  if (!cfg) {
    console.warn('[lead] Email пропущен: не заданы SMTP_HOST / LEADS_EMAIL_TO')
    return { status: 'skipped' }
  }
  try {
    await sendLeadEmail(cfg, notice)
    return { status: 'ok' }
  } catch (e) {
    return { status: 'failed', error: errText(e) }
  }
}

async function notifyLead(id: number, notice: LeadNotice) {
  const [tg, mail] = await Promise.all([deliverTelegram(notice), deliverEmail(notice)])
  const errors = [tg.error && `Telegram: ${tg.error}`, mail.error && `Email: ${mail.error}`].filter(Boolean).join(' | ')
  if (errors) console.error(`[lead ${id}] ${maskPhoneForLog(notice.phone)} доставка не удалась:`, errors)
  try {
    const payload = await getPayloadClient()
    await payload.update({
      collection: 'leads',
      id,
      data: {
        notifications: {
          deliveryTelegram: tg.status,
          deliveryTelegramError: tg.error,
          telegramSent: tg.status === 'ok',
          deliveryEmail: mail.status,
          deliveryEmailError: mail.error,
          emailSent: mail.status === 'ok',
          lastError: errors || null,
        },
      },
    })
  } catch (e) {
    console.error(`[lead ${id}] не удалось записать статус доставки:`, errText(e))
  }
}
