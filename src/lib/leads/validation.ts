import { z } from 'zod'

/** Нормализация российского номера в +7XXXXXXXXXX; null, если не получилось. */
export function normalizePhone(raw: string): string | null {
  let d = raw.replace(/\D/g, '')
  if (d.length === 11 && (d[0] === '7' || d[0] === '8')) d = d.slice(1)
  if (d.length !== 10) return null
  return `+7${d}`
}

/** Значение поля «Курс» для заявки без выбранного курса. */
export const CONSULTATION = ''

export type LeadField = 'name' | 'phone' | 'course' | 'consent'
export type FieldErrors = Partial<Record<LeadField, string>>

/**
 * Общая схема заявки (клиент и сервер).
 * courseKeys: допустимые ключи курсов (predmet/uroven); пустой курс = «консультация».
 */
export function makeLeadSchema(courseKeys: readonly string[]) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(2, 'Укажите имя (от 2 символов)')
      .max(60, 'Имя слишком длинное (до 60 символов)'),
    phone: z
      .string()
      .trim()
      .transform((v, ctx) => {
        const n = normalizePhone(v)
        if (!n) ctx.addIssue({ code: 'custom', message: 'Введите номер полностью: +7 (XXX) XXX-XX-XX' })
        return n ?? ''
      }),
    course: z
      .string()
      .trim()
      .max(120)
      .refine((v) => v === CONSULTATION || courseKeys.includes(v), 'Выберите курс из списка'),
    consent: z.literal(true, { error: 'Нужно согласие на обработку персональных данных' }),
  })
}

export type LeadInput = z.infer<ReturnType<typeof makeLeadSchema>>

/** Достаёт поля из FormData в сырой объект для схемы. */
export function rawLeadFromForm(fd: FormData) {
  const str = (k: string) => (typeof fd.get(k) === 'string' ? (fd.get(k) as string) : '')
  const c = str('consent')
  return { name: str('name'), phone: str('phone'), course: str('course'), consent: c === 'on' || c === 'true' }
}

/** Первое сообщение по каждому полю. */
export function fieldErrorsOf(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {}
  for (const i of error.issues) {
    const k = i.path[0] as LeadField
    if (k && !out[k]) out[k] = i.message
  }
  return out
}
