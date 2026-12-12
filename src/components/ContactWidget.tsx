import { Phone, X } from 'lucide-react'
import type { SiteSetting } from '../payload-types'
import { formatHours, getMessengers, isTodo, telHref } from '../lib/site'
import { MessengerButtons } from './Messengers'
import s from './widget.module.css'
import u from './ui.module.css'

/**
 * Плавающая кнопка связи, только ≥768px. <details>: открывается без JS;
 * Esc, клик вне карточки и возврат фокуса на кнопку — общий скрипт PopoverScript.
 */
export function ContactWidget({ settings }: { settings: SiteSetting }) {
  const tel = !isTodo(settings.phone) ? telHref(settings.phone) : null
  const messengers = getMessengers(settings)
  const hours = formatHours(settings.workHours)
  if (!tel && messengers.length === 0) return null
  return (
    <div className={s.widget}>
      <details className={s.details} data-popover>
        <summary className={s.fab} aria-label="Связаться с нами" aria-expanded="false">
          <Phone className={s.iconOpen} size={26} strokeWidth={1.75} aria-hidden="true" />
          <X className={s.iconClose} size={26} strokeWidth={1.75} aria-hidden="true" />
        </summary>
        <div className={s.card} role="dialog" aria-label="Связаться с нами">
          <p className={s.title}>Связаться с нами</p>
          {tel && (
            <a className={s.tel} href={tel} data-goal="click_phone">
              {settings.phone}
            </a>
          )}
          {hours.length > 0 && (
            <p className={s.hours}>
              {hours.map((h) => (
                <span key={h}>{h}</span>
              ))}
            </p>
          )}
          {messengers.length > 0 && (
            <div className={s.msgr}>
              <MessengerButtons items={messengers} />
            </div>
          )}
          <a className={`${u.btn} ${u.primary} ${s.apply}`} href="/#apply">
            Оставить заявку
          </a>
        </div>
      </details>
    </div>
  )
}
