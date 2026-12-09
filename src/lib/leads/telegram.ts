import { formatDateTime } from './format'

export const escapeHtml = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export type LeadNotice = {
  course: string
  name: string
  phone: string
  page: string
  utm: Record<string, string>
  at: Date
}

/**
 * Текст заявки для Telegram (parse_mode=HTML). Все значения экранируются.
 * Телефон выводится как +7XXXXXXXXXX без разметки: Telegram сам делает номер в международном формате кликабельным.
 */
export function formatTelegramMessage(n: LeadNotice): string {
  const utm = Object.entries(n.utm)
    .filter(([, v]) => v)
    .map(([k, v]) => `${escapeHtml(k)}=${escapeHtml(v)}`)
    .join(', ')
  const lines = [
    '<b>Новая заявка с сайта</b>',
    `<b>Курс:</b> ${escapeHtml(n.course)}`,
    `<b>Имя:</b> ${escapeHtml(n.name)}`,
    `<b>Телефон:</b> ${escapeHtml(n.phone)}`,
    `<b>Страница:</b> ${escapeHtml(n.page)}`,
    `<b>UTM:</b> ${utm || 'нет'}`,
    `<b>Время:</b> ${formatDateTime(n.at)} (Краснодар, МСК)`,
  ]
  return lines.join('\n')
}

/** Отправка в Telegram Bot API. Бросает исключение при сбое. */
export async function sendTelegram(token: string, chatId: string, text: string): Promise<void> {
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true }),
    signal: AbortSignal.timeout(8000),
  })
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { description?: string } | null
    throw new Error(`Telegram ${res.status}: ${body?.description ?? res.statusText}`)
  }
}
