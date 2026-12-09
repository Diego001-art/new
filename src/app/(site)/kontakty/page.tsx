import type { Metadata } from 'next'
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react'
import { getAllCourses } from '../../../lib/catalog'
import { SITE_URL } from '../../../lib/constants'
import { organizationJsonLd } from '../../../lib/jsonld'
import { buildMetadata } from '../../../lib/seo'
import { fullAddress, formatHours, getSettings, isDev, isTodo, telHref, telegramHref, whatsappHref } from '../../../lib/site'
import { Breadcrumbs } from '../../../components/Breadcrumbs'
import { JsonLd } from '../../../components/JsonLd'
import { Todo } from '../../../components/Todo'
import { Apply } from '../../../components/home/Sections'
import { MapEmbed } from '../../../components/contacts/MapEmbed'
import m from '../../../components/contacts/contacts.module.css'
import c from '../../../components/catalog/catalog.module.css'
import u from '../../../components/ui.module.css'

export const revalidate = 86400

const PATH = '/kontakty'
const CRUMBS = [
  { name: 'Главная', href: '/' },
  { name: 'Контакты', href: PATH },
]
const ico = { size: 22, strokeWidth: 1.75, 'aria-hidden': true } as const

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    seo: null,
    path: PATH,
    title: 'Контакты и адрес — [Школа] в Краснодаре',
    description: 'Адрес, телефон, часы работы и схема проезда. Запись на пробное занятие по телефону, в мессенджерах и через форму.',
  })
}

/** Значение показываем, если оно заполнено; в dev заглушки видны для проверки вёрстки. */
const filled = (v?: string | null) => !!v && (isDev || !isTodo(v))

export default async function ContactsPage() {
  const [settings, courses] = await Promise.all([getSettings(), getAllCourses()])
  const tel = !isTodo(settings.phone) ? telHref(settings.phone) : null
  const wa = whatsappHref(settings.whatsapp)
  const tg = telegramHref(settings.telegram)
  const address = fullAddress(settings)
  const hours = formatHours(settings.workHours)
  const lic = settings.educationLicense
  const legal = settings.legal
  const requisites: [string, string | null | undefined][] = [
    ['Юридическое лицо', settings.legalName],
    ['ИНН', legal?.inn],
    ['ОГРН', legal?.ogrn],
    ['Юр. адрес', legal?.legalAddress],
  ]
  const shownReq = requisites.filter(([, v]) => filled(v))
  const hasLicense = !!lic?.number && (isDev || !isTodo(lic.number))
  const jsonLd = organizationJsonLd(settings)
  const widget = settings.yandexMapWidgetUrl

  return (
    <div className={c.tightPage}>
      <JsonLd data={jsonLd} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ContactPage',
          url: `${SITE_URL}${PATH}`,
          name: 'Контакты',
          mainEntity: { '@id': `${SITE_URL}/#organization` },
        }}
      />
      <section className={c.hero} aria-labelledby="h1">
        <div className={u.container}>
          <Breadcrumbs items={CRUMBS} />
          <h1 id="h1">Контакты школы в Краснодаре</h1>
          <div className={c.intro}>
            <p>Позвоните, напишите в мессенджер или приходите на пробное занятие. Администратор отвечает в рабочее время.</p>
          </div>
          <div className={m.grid}>
            <div className={m.card}>
              <h2>Как с нами связаться</h2>
              <ul className={m.nap}>
                {address && (
                  <li>
                    <MapPin {...ico} />
                    <span>
                      <Todo text={address} />
                      {filled(settings.address?.district) && (
                        <small>
                          Район: <Todo text={settings.address?.district} />
                        </small>
                      )}
                    </span>
                  </li>
                )}
                <li>
                  <Phone {...ico} />
                  {tel ? (
                    <a href={tel} data-goal="click_phone">
                      {settings.phone}
                    </a>
                  ) : (
                    <Todo text={settings.phone} />
                  )}
                </li>
                {settings.email && (
                  <li>
                    <Mail {...ico} />
                    {isTodo(settings.email) ? <Todo text={settings.email} /> : <a href={`mailto:${settings.email}`}>{settings.email}</a>}
                  </li>
                )}
                {hours.length > 0 && (
                  <li>
                    <Clock {...ico} />
                    <span>
                      {hours.map((h) => (
                        <span key={h} style={{ display: 'block' }}>
                          {h}
                        </span>
                      ))}
                    </span>
                  </li>
                )}
              </ul>
              {(wa || tg) && (
                <div className={m.msgr}>
                  {wa && (
                    <a className={`${u.btn} ${u.outline}`} href={wa} rel="noopener" data-goal="click_whatsapp">
                      <MessageCircle size={20} strokeWidth={1.75} aria-hidden="true" />
                      WhatsApp
                    </a>
                  )}
                  {tg && (
                    <a className={`${u.btn} ${u.outline}`} href={tg} rel="noopener" data-goal="click_telegram">
                      <Send size={20} strokeWidth={1.75} aria-hidden="true" />
                      Telegram
                    </a>
                  )}
                </div>
              )}
              {(filled(settings.howToGet) || filled(settings.nearbyDistricts)) && (
                <div className={m.how}>
                  <h2>Как добраться</h2>
                  {filled(settings.howToGet) &&
                    settings.howToGet!
                      .split(/\n+/)
                      .filter(Boolean)
                      .map((t, i) => (
                        <p key={i}>
                          <Todo text={t} />
                        </p>
                      ))}
                  {filled(settings.nearbyDistricts) && (
                    <p className={m.muted}>
                      Рядом: <Todo text={settings.nearbyDistricts} />
                    </p>
                  )}
                </div>
              )}
            </div>
            <div>
              {widget ? (
                <MapEmbed widgetUrl={widget} mapUrl={settings.yandexMapUrl} address={address} />
              ) : (
                <div className={m.map}>
                  <div className={m.mapStub} role="img" aria-label="Место для карты Яндекса">
                    <MapPin size={32} strokeWidth={1.75} aria-hidden="true" />
                    <p>{isDev ? <Todo text="[Карта Яндекса: виджет конструктора]" /> : address}</p>
                    {settings.yandexMapUrl && (
                      <a href={settings.yandexMapUrl} rel="noopener noreferrer" target="_blank">
                        Открыть на Яндекс Картах
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      {(shownReq.length > 0 || hasLicense) && (
        <section className={u.section} aria-labelledby="req-h">
          <div className={u.container}>
            <div className={m.card} style={{ maxWidth: 820 }}>
              <h2 id="req-h">Реквизиты и лицензия</h2>
              <dl className={m.req}>
                {shownReq.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>
                      <Todo text={v} />
                    </dd>
                  </div>
                ))}
                {hasLicense && (
                  <div>
                    <dt>Лицензия</dt>
                    <dd>
                      № <Todo text={lic!.number} />
                      {lic!.date ? ` от ${new Date(lic!.date).toLocaleDateString('ru-RU', { timeZone: 'Europe/Moscow' })}` : ''}
                      {lic!.registryUrl && !isTodo(lic!.registryUrl) && (
                        <>
                          {' '}
                          (<a href={lic!.registryUrl} rel="noopener noreferrer" target="_blank">запись в реестре</a>)
                        </>
                      )}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </section>
      )}
      <Apply settings={settings} courses={courses} alt />
    </div>
  )
}
