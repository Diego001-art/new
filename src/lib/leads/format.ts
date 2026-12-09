/** «09.12.2026 14:05» в часовом поясе школы (Краснодар = Europe/Moscow). */
export const formatDateTime = (d: Date): string =>
  new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
    .format(d)
    .replace(',', '')

/** Маска телефона для логов: +7XXX***XX */
export const maskPhoneForLog = (p: string): string => p.replace(/^(\+7\d{3})\d{5}(\d{2})$/, '$1***$2')
