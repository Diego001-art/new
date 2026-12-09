import { MessageCircle, Phone } from 'lucide-react'
import type { SiteSetting } from '../payload-types'
import { isTodo, telHref, whatsappHref } from '../lib/site'
import s from './sticky.module.css'
import u from './ui.module.css'

/** Липкая панель связи, только <768px. Не перекрывает контент: у body есть padding-bottom. */
export function StickyBar({ settings }: { settings: SiteSetting }) {
  const tel = telHref(settings.phone)
  const wa = whatsappHref(settings.whatsapp)
  // в prod показываем только реально заполненный телефон
  const telOk = tel && (!isTodo(settings.phone) || process.env.NODE_ENV !== 'production')
  return (
    <nav className={s.bar} aria-label="Быстрая связь">
      {telOk && (
        <a className={`${u.btn} ${u.outline}`} href={tel} data-goal="click_phone">
          <Phone size={20} strokeWidth={1.75} aria-hidden="true" />
          Позвонить
        </a>
      )}
      {wa && (
        <a className={`${u.btn} ${u.outline}`} href={wa} rel="noopener" data-goal="click_whatsapp">
          <MessageCircle size={20} strokeWidth={1.75} aria-hidden="true" />
          WhatsApp
        </a>
      )}
      <a className={`${u.btn} ${u.primary}`} href="/#apply">
        Записаться
      </a>
    </nav>
  )
}
