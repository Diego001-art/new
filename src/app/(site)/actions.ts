'use server'

export type LeadResult = { ok: true } | { ok: false; error: string }

/**
 * Заглушка отправки заявки.
 * TODO: следующая задача: серверная валидация (имя, телефон PHONE_RE, согласие), проверка honeypot,
 * rate limit, запись в коллекцию leads (Local API) и уведомления (Telegram/email).
 */
export async function submitLead(_formData: FormData): Promise<LeadResult> {
  return { ok: true }
}
