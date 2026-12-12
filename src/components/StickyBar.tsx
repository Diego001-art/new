import { MessageSquare, Phone } from 'lucide-react'
import type { SiteSetting } from '../payload-types'
import { getMessengers, isTodo, telHref } from '../lib/site'
import { ApplyLink } from './ApplyLink'
import { MessengerButtons } from './Messengers'
import s from './sticky.module.css'
import u from './ui.module.css'

/**
 * Липкая панель связи, только <768px: Позвонить · Написать (список мессенджеров) · Записаться.
 * «Написать» — <details>: работает без JS; закрытие по Esc/клику вне даёт общий скрипт PopoverScript.
 */
export function StickyBar({ settings }: { settings: SiteSetting }) {
  const tel = telHref(settings.phone)
  const messengers = getMessengers(settings)
  // в prod показываем только реально заполненный телефон
  const telOk = tel && (!isTodo(settings.phone) || process.env.NODE_ENV !== 'production')
  return (
    <nav className={s.bar} aria-label="Быстрая связь">
      {telOk && (
        <a className={`${u.btn} ${u.outline} ${s.item}`} href={tel} data-goal="click_phone">
          <Phone size={20} strokeWidth={1.75} aria-hidden="true" />
          Позвонить
        </a>
      )}
      {messengers.length > 0 && (
        <details className={s.write} data-popover>
          <summary className={`${u.btn} ${u.outline} ${s.item}`} aria-expanded="false">
            <MessageSquare size={20} strokeWidth={1.75} aria-hidden="true" />
            Написать
          </summary>
          <div className={s.panel}>
            <MessengerButtons items={messengers} prefix="Написать в " />
          </div>
        </details>
      )}
      <ApplyLink className={`${u.btn} ${u.primary} ${s.item} ${s.apply}`}>Записаться</ApplyLink>
    </nav>
  )
}
