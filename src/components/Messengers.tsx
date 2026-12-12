import { MessageCircle, MessageSquare, Send } from 'lucide-react'
import type { Messenger } from '../lib/site'
import u from './ui.module.css'

const ICONS = { whatsapp: MessageCircle, telegram: Send, max: MessageSquare } as const

export function MessengerIcon({ k, size = 20 }: { k: Messenger['key']; size?: number }) {
  const I = ICONS[k]
  return <I size={size} strokeWidth={1.75} aria-hidden="true" />
}

/** Кнопки мессенджеров (иконка + подпись). `prefix` — например «Написать в». */
export function MessengerButtons({ items, prefix = '', className = '' }: { items: Messenger[]; prefix?: string; className?: string }) {
  return (
    <>
      {items.map((m) => (
        <a key={m.key} className={`${u.btn} ${u.outline} ${className}`} href={m.href} rel="noopener" target="_blank" data-goal={m.goal}>
          <MessengerIcon k={m.key} />
          {prefix}
          {m.label}
        </a>
      ))}
    </>
  )
}
