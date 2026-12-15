import type { SiteSetting } from '../payload-types'
import { SITE_URL } from './constants'
import { isTodo } from './site'

const val = (v: string | null | undefined, label: string) => (!v || isTodo(v) ? `[${label}]` : v)
const opt = (v: string | null | undefined) => (!v || isTodo(v) ? null : v)

/** Данные оператора ПДн для юридических текстов; чего нет в SiteSettings, выводится как [заглушка]. */
export function operatorOf(s: SiteSetting) {
  const date = s.consentDocDate
    ? new Date(s.consentDocDate).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Moscow' })
    : '[Дата редакции]'
  return {
    // реквизиты не заполнены: название школы всё равно подставляется, юрлицо остаётся заглушкой
    name: !s.legalName || isTodo(s.legalName) ? `школа «${s.name}»` : s.legalName,
    inn: opt(s.legal?.inn),
    ogrn: opt(s.legal?.ogrn),
    // юридический адрес, а если не указан, адрес школы
    address: opt(s.legal?.legalAddress) ?? (s.address?.street ? `г. ${s.address.city || 'Краснодар'}, ${s.address.street}, ${s.address.house ?? ''}`.replace(/,\s*$/, '') : '[Адрес]'),
    email: s.email && !isTodo(s.email) ? s.email : null,
    phone: val(s.phone, 'Телефон'),
    site: new URL(SITE_URL).host,
    retentionDays: s.leadsRetentionDays ?? 365,
    version: s.consentDocVersion || '[Версия]',
    date,
  }
}
export type Operator = ReturnType<typeof operatorOf>
