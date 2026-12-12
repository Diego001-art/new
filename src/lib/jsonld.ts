import type { SiteSetting } from '../payload-types'
import { LATIN_NAME, SITE_URL } from './constants'
import { isTodo, phoneIntl } from './site'

const DAY_URL: Record<string, string> = {
  mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday',
}

/** EducationalOrganization + LocalBusiness. Поля-заглушки в [] пропускаются. */
/** Без названия (заглушка) блок не выводится вовсе: Organization без name невалидна для Google. */
export function organizationJsonLd(s: SiteSetting) {
  const ok = (v?: string | null): v is string => !!v && !isTodo(v)
  if (!ok(s.name)) return null
  const a = s.address
  const address = {
    '@type': 'PostalAddress',
    addressCountry: 'RU',
    addressRegion: 'Краснодарский край',
    ...(ok(a?.city) && { addressLocality: a.city }),
    ...(ok(a?.street) && { streetAddress: [a.street, a.house].filter(ok).join(', ') }),
    ...(ok(a?.postalCode) && { postalCode: a.postalCode }),
  }
  const hours = (s.workHours ?? []).filter((h) => (h.days ?? []).length > 0).map((h) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: (h.days ?? []).map((d) => DAY_URL[d]),
    opens: h.open,
    closes: h.close,
  }))
  const sameAs = [...(s.socials ?? []).map((x) => x.url), s.yandexMapsUrl, s.twoGisUrl].filter(ok)
  return {
    '@context': 'https://schema.org',
    '@type': ['EducationalOrganization', 'LocalBusiness'],
    '@id': `${SITE_URL}/#organization`,
    url: SITE_URL,
    name: s.name,
    alternateName: LATIN_NAME,
    ...(ok(s.legalName) && { legalName: s.legalName }),
    ...(phoneIntl(s.phone) && { telephone: phoneIntl(s.phone) }),
    ...(ok(s.email) && { email: s.email }),
    ...(s.foundedYear && { foundingDate: s.foundedMonth ? `${s.foundedYear}-${String(s.foundedMonth).padStart(2, '0')}` : String(s.foundedYear) }),
    ...(ok(a?.street) && { address }),
    ...(s.geo?.lat != null && s.geo?.lng != null && {
      geo: { '@type': 'GeoCoordinates', latitude: s.geo.lat, longitude: s.geo.lng },
    }),
    ...(ok(s.yandexMapUrl) && { hasMap: s.yandexMapUrl }),
    ...(hours.length > 0 && { openingHoursSpecification: hours }),
    ...(sameAs.length > 0 && { sameAs }),
  }
}
