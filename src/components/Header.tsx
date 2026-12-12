import Link from 'next/link'
import { Phone } from 'lucide-react'
import type { SiteSetting } from '../payload-types'
import { isTodo, telHref } from '../lib/site'
import { Todo } from './Todo'
import { Logo } from './Logo'
import { ApplyLink } from './ApplyLink'
import { MobileMenu } from './MobileMenu'
import { NAV } from './nav'
import s from './header.module.css'
import u from './ui.module.css'

export function Header({ settings }: { settings: SiteSetting }) {
  const tel = !isTodo(settings.phone) ? telHref(settings.phone) : null
  return (
    <header className={s.header}>
      <div className={`${u.container} ${s.in}`}>
        <Logo name={settings.name} />
        <nav className={s.navD} aria-label="Основное меню">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}>
              {n.label}
            </Link>
          ))}
        </nav>
        {tel ? (
          <a className={s.phone} href={tel} data-goal="click_phone">
            <Phone size={20} strokeWidth={1.75} aria-hidden="true" />
            {settings.phone}
          </a>
        ) : (
          <span className={s.phone}>
            <Phone size={20} strokeWidth={1.75} aria-hidden="true" />
            <Todo text={settings.phone} />
          </span>
        )}
        <ApplyLink className={`${u.btn} ${u.primary} ${u.sm} ${s.cta}`}>Записаться</ApplyLink>
        <MobileMenu items={NAV.map((n) => ({ ...n }))} />
      </div>
    </header>
  )
}
