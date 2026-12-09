import nodemailer from 'nodemailer'
import { escapeHtml, type LeadNotice } from './telegram'
import { formatDateTime } from './format'

export type SmtpEnv = { host: string; port: number; user?: string; pass?: string; from: string; to: string }

/** Конфиг SMTP из env; null, если не задан (отправка пропускается). */
export function smtpFromEnv(env: NodeJS.ProcessEnv = process.env): SmtpEnv | null {
  const host = env.SMTP_HOST
  const to = env.LEADS_EMAIL_TO
  if (!host || !to) return null
  return {
    host,
    port: Number(env.SMTP_PORT) || 587,
    user: env.SMTP_USER || undefined,
    pass: env.SMTP_PASS || undefined,
    from: env.SMTP_FROM || env.SMTP_USER || to,
    to,
  }
}

export async function sendLeadEmail(cfg: SmtpEnv, n: LeadNotice): Promise<void> {
  const transport = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.port === 465,
    auth: cfg.user ? { user: cfg.user, pass: cfg.pass } : undefined,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  })
  const utm = Object.entries(n.utm).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`).join(', ') || 'нет'
  const rows: [string, string][] = [
    ['Курс', n.course],
    ['Имя', n.name],
    ['Телефон', n.phone],
    ['Страница', n.page],
    ['UTM', utm],
    ['Время', `${formatDateTime(n.at)} (Краснодар, МСК)`],
  ]
  await transport.sendMail({
    from: cfg.from,
    to: cfg.to,
    subject: `Новая заявка: ${n.course}`,
    text: rows.map(([k, v]) => `${k}: ${v}`).join('\n'),
    html:
      '<h2>Новая заявка с сайта</h2><table>' +
      rows
        .map(([k, v]) => `<tr><td><b>${k}</b></td><td>${k === 'Телефон' ? `<a href="tel:${escapeHtml(v)}">${escapeHtml(v)}</a>` : escapeHtml(v)}</td></tr>`)
        .join('') +
      '</table>',
  })
}
