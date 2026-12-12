import Link from 'next/link'
import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import type { SiteSetting } from '../payload-types'
import { fullAddress, formatHours, getMessengers, isTodo, telHref, yandexMapLinks } from '../lib/site'
import { Todo } from './Todo'
import { Logo } from './Logo'
import { MessengerIcon } from './Messengers'
import { MapEmbed } from './contacts/MapEmbed'
import { LEGAL, NAV } from './nav'
import s from './footer.module.css'
import u from './ui.module.css'

const ico = { size: 20, strokeWidth: 1.75, 'aria-hidden': true } as const

export function Footer({ settings }: { settings: SiteSetting }) {
  const tel = !isTodo(settings.phone) ? telHref(settings.phone) : null
  const messengers = getMessengers(settings)
  const links = yandexMapLinks(settings)
  const hours = formatHours(settings.workHours)
  const address = fullAddress(settings)
  const year = new Date().getFullYear()
  return (
    <footer className={s.footer} id="contacts" data-on-navy>
      <div className={u.container}>
        <div className={s.grid}>
          <div>
            <Logo name={settings.name} footer />
            <p className={s.about}>Школа дополнительного образования в Краснодаре. Подготовка к ОГЭ и ЕГЭ по 11 предметам.</p>
          </div>
          <nav aria-label="Разделы сайта">
            <h3>Разделы</h3>
            <ul className={s.list}>
              {NAV.filter((n) => n.href !== '/kontakty').map((n) => (
                <li key={n.href}>
                  <Link href={n.href}>{n.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h3>Контакты</h3>
            <ul className={s.contact}>
              {address && (
                <li>
                  <MapPin {...ico} />
                  <span>
                    <Todo text={address} />
                  </span>
                </li>
              )}
              <li>
                <Phone {...ico} />
                {tel ? <a href={tel} data-goal="click_phone">{settings.phone}</a> : <Todo text={settings.phone} />}
              </li>
              {settings.email && (
                <li>
                  <Mail {...ico} />
                  {isTodo(settings.email) ? <Todo text={settings.email} /> : <a href={`mailto:${settings.email}`}>{settings.email}</a>}
                </li>
              )}
              {messengers.map((m) => (
                <li key={m.key}>
                  <MessengerIcon k={m.key} />
                  <a href={m.href} rel="noopener" target="_blank" data-goal={m.goal}>{m.label}</a>
                </li>
              ))}
              {hours.length > 0 && (
                <li>
                  <Clock {...ico} />
                  <span>
                    {hours.map((h, i) => (
                      <span key={h}>
                        {i > 0 && <br />}
                        {h}
                      </span>
                    ))}
                  </span>
                </li>
              )}
            </ul>
          </div>
          <div>
            <h3>Как добраться</h3>
            {address ? (
              <MapEmbed compact widgetUrl={links.widget} mapUrl={links.open} routeUrl={links.route} address={address} />
            ) : (
              <div className={s.map} role="img" aria-label="Место для карты Яндекса">
                <div>
                  <MapPin {...ico} size={24} />
                  Карта Яндекса
                </div>
              </div>
            )}
          </div>
        </div>
        <div className={s.legal}>
          <span>
            © {year} <Todo text={settings.name} />
          </span>
          {LEGAL.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  )
}
