import type { Metadata } from 'next'
import { Check } from 'lucide-react'
import { getAllCourses } from '../../../lib/catalog'
import { SITE_URL, priceUnitLabel } from '../../../lib/constants'
import { subjectOf } from '../../../lib/home-data'
import { getPayloadClient } from '../../../lib/payload'
import { buildMetadata } from '../../../lib/seo'
import { getSettings, isDev, isTodo, telHref } from '../../../lib/site'
import { Breadcrumbs } from '../../../components/Breadcrumbs'
import { JsonLd } from '../../../components/JsonLd'
import { Todo } from '../../../components/Todo'
import { Apply } from '../../../components/home/Sections'
import { Section } from '../../../components/catalog/Blocks'
import { PricingTable, hasRealPrice, type PriceGroup } from '../../../components/pricing/PricingTable'
import p from '../../../components/pricing/pricing.module.css'
import c from '../../../components/catalog/catalog.module.css'
import u from '../../../components/ui.module.css'

export const revalidate = 86400

const PATH = '/ceny'
const CRUMBS = [
  { name: 'Главная', href: '/' },
  { name: 'Цены', href: PATH },
]

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    seo: null,
    path: PATH,
    title: 'Цены на курсы ОГЭ и ЕГЭ в Краснодаре — {Школа}',
    description:
      'Стоимость подготовки к ОГЭ и ЕГЭ по 11 предметам: группы, индивидуально, онлайн. Что входит в цену, скидки, оплата.',
  })
}

type Item = { text?: string | null; id?: string | null }
/** В prod пункты-заглушки в [] не выводятся; в dev видны для проверки вёрстки. */
const visible = (rows: Item[] | null | undefined, keepTodo: boolean) =>
  (rows ?? []).filter((r) => r.text && (keepTodo || isDev || !isTodo(r.text)))

const List = ({ rows }: { rows: Item[] }) => (
  <ul>
    {rows.map((r, i) => (
      <li key={r.id ?? i}>
        <Check size={22} strokeWidth={1.75} aria-hidden="true" />
        <span>
          <Todo text={r.text} />
        </span>
      </li>
    ))}
  </ul>
)

export default async function PricingPage() {
  const payload = await getPayloadClient()
  const [settings, courses, page] = await Promise.all([getSettings(), getAllCourses(), payload.findGlobal({ slug: 'pricing-page' })])

  const groups: PriceGroup[] = []
  for (const course of courses) {
    const subj = subjectOf(course)
    if (!subj) continue
    let g = groups.find((x) => x.slug === subj.slug)
    if (!g) groups.push((g = { slug: subj.slug, title: subj.title, courses: [] }))
    g.courses.push({ course, key: `${subj.slug}/${course.slug}`, href: `/predmety/${subj.slug}/${course.slug}` })
  }

  const included = visible(page.included, true)
  const howToPay = visible(page.howToPay, true)
  const discounts = (page.discounts ?? []).filter((r) => r.text && !isTodo(r.text))
  const lic = settings.educationLicense
  const licenseOk = !!lic?.number && !isTodo(lic.number)
  const licDate = lic?.date ? new Date(lic.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Moscow' }) : null

  const offers = groups
    .flatMap((g) => g.courses)
    .filter(({ course }) => hasRealPrice(course))
    .map(({ course, href }) => ({
      '@type': 'Offer',
      price: course.price,
      priceCurrency: 'RUB',
      category: priceUnitLabel(course.priceUnit),
      url: `${SITE_URL}${href}`,
      itemOffered: { '@type': 'Course', name: course.title, url: `${SITE_URL}${href}` },
    }))
  const catalog = offers.length
    ? { '@context': 'https://schema.org', '@type': 'OfferCatalog', name: 'Цены на занятия и курсы', url: `${SITE_URL}${PATH}`, itemListElement: offers }
    : null

  const phone = settings.phone
  const tel = telHref(phone)
  const phoneNode = isTodo(phone) ? <Todo text={phone} /> : <a href={tel ?? undefined} data-goal="click_phone">{phone}</a>

  let alt = false
  const next = (present: boolean) => {
    const v = alt
    if (present) alt = !alt
    return v
  }
  const infoAlt = next(included.length > 0 || howToPay.length > 0)
  const discAlt = next(discounts.length > 0)
  const taxAlt = next(licenseOk)
  const applyAlt = alt

  return (
    <div className={c.tightPage}>
      <JsonLd data={catalog} />
      <section className={c.hero} aria-labelledby="h1">
        <div className={u.container}>
          <Breadcrumbs items={CRUMBS} />
          <h1 id="h1">Цены на занятия и курсы</h1>
          <div className={c.intro}>
            <p>Стоимость указана по курсам: уровень, формат, длительность и цена. Пробное занятие можно заказать из любой строки.</p>
          </div>
        </div>
      </section>

      <section className={`${u.section} ${u.sectionAlt}`} id="prices" aria-label="Цены по предметам">
        <div className={u.container}>
          {groups.length === 0 ? (
            <div className={p.empty}>
              <p>Цены уточняются, позвоните {phoneNode}.</p>
            </div>
          ) : (
            <>
              {groups.length > 3 && (
                <ul className={c.chips} aria-label="Перейти к предмету" style={{ marginBottom: 'var(--space-4)' }}>
                  {groups.map((g) => (
                    <li key={g.slug}>
                      <a href={`#predmet-${g.slug}`}>{g.title}</a>
                    </li>
                  ))}
                </ul>
              )}
              {groups.map((g) => <PricingTable key={g.slug} group={g} />)}
            </>
          )}
        </div>
      </section>

      {(included.length > 0 || howToPay.length > 0) && (
        <section className={`${u.section} ${infoAlt ? u.sectionAlt : ''}`} id="info" aria-label="Стоимость и оплата">
          <div className={`${u.container} ${p.lists}`}>
            {included.length > 0 && (
              <div>
                <h2>Что входит в стоимость</h2>
                <List rows={included} />
              </div>
            )}
            {howToPay.length > 0 && (
              <div>
                <h2>Как оплатить</h2>
                <List rows={howToPay} />
              </div>
            )}
          </div>
        </section>
      )}

      {discounts.length > 0 && (
        <Section id="discounts" eyebrow="Условия" title="Скидки" alt={discAlt}>
          <div className={p.lists}>
            <List rows={discounts} />
          </div>
        </Section>
      )}

      {licenseOk && (
        <Section id="tax" eyebrow="Налоги" title="Налоговый вычет за обучение" alt={taxAlt}>
          <div className={p.note}>
            <p>
              Образовательная деятельность ведётся на основании лицензии № {lic!.number}
              {licDate ? ` от ${licDate}` : ''}.{' '}
              {lic!.registryUrl && (
                <a href={lic!.registryUrl} target="_blank" rel="noopener noreferrer">
                  Запись в реестре лицензий
                </a>
              )}
            </p>
            <p style={{ marginTop: 12 }}>Наличие лицензии учитывается при оформлении социального налогового вычета на обучение. Условия получения уточняйте в налоговой службе.</p>
          </div>
        </Section>
      )}

      <Apply settings={settings} courses={courses} alt={applyAlt} />
    </div>
  )
}
