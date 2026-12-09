import type { Metadata } from 'next'
import type { Course, Faq, Subject, Teacher } from '../payload-types'
import { NOINDEX_SITE, SITE_URL, priceUnitLabel } from './constants'
import { lexicalToText } from './lexical'
import { getSettings, isTodo } from './site'

const hasTodo = (v?: string | null) => !v || /\[[^\]]*\]/.test(v)

type SeoLike = { title?: string | null; description?: string | null; canonical?: string | null; noindex?: boolean | null; ogImage?: unknown } | null | undefined

/** Подстановка [Школа] из SiteSettings, если оно заполнено. */
async function schoolName(): Promise<string | null> {
  const s = await getSettings()
  return isTodo(s.name) ? null : s.name
}

const TITLE_MAX = 60
const SUFFIX_RE = /\s+[—–|-]\s+\[Школа\]$/

/** Обрезка по границе слова: без «хвоста» из полуслова, с многоточием. */
export function truncateWords(text: string, max = TITLE_MAX): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  const at = cut.lastIndexOf(' ')
  return `${(at > max / 2 ? cut.slice(0, at) : cut).replace(/[\s,;:—–-]+$/, '')}…`
}

/**
 * Автозаголовок ≤60 символов: если вместе с « — [Школа]» длиннее, суффикс отбрасывается;
 * если и без суффикса длинно, режем по слову. Заданный редактором seo.title не трогаем.
 */
export function fitTitle(raw: string, school: string | null): string {
  const sub = (t: string) => (school ? t.replace('[Школа]', school) : t)
  const full = sub(raw)
  if (full.length <= TITLE_MAX) return full
  return truncateWords(raw.replace(SUFFIX_RE, '').replace('[Школа]', school ?? '[Школа]').trim())
}

export async function buildMetadata(args: { seo: SeoLike; path: string; title: string; description: string; ownOgImage?: boolean }): Promise<Metadata> {
  const school = await schoolName()
  const sub = (t: string) => (school ? t.replace('[Школа]', school) : t)
  const title = args.seo?.title ? sub(args.seo.title) : fitTitle(args.title, school)
  const description = sub(args.seo?.description || args.description)
  const c = args.seo?.canonical
  const url = c ? (c.startsWith('/') ? `${SITE_URL}${c}` : c) : `${SITE_URL}${args.path}`
  const og = args.seo?.ogImage && typeof args.seo.ogImage === 'object' ? (args.seo.ogImage as { url?: string | null }).url : null
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: NOINDEX_SITE ? { index: false, follow: false } : args.seo?.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: 'website',
      locale: 'ru_RU',
      url,
      title,
      description,
      siteName: school ?? undefined,
      // у страницы нет своей картинки (opengraph-image рядом с page): общая карточка 1200×630
      ...((og || !args.ownOgImage) && { images: [{ url: og || '/og/default', width: 1200, height: 630 }] }),
    },
  }
}

/** Фолбэки по шаблонам ARCHITECTURE.md, раздел 4 (когда seo-поле пусто). */
export function subjectFallback(subject: Subject): { title: string; description: string } {
  return {
    title: `${subject.title}: курсы и подготовка в Краснодаре`,
    description: (subject.shortDescription || `Курсы по предмету «${subject.title}» в Краснодаре: ОГЭ, ЕГЭ и школьная программа. Пробное занятие.`).slice(0, 150),
  }
}

const FORMAT_LABEL: Record<string, string> = { group: 'группа', individual: 'индивидуально', online: 'онлайн' }

export function courseFallback(course: Course, subject: Subject): { title: string; description: string } {
  const priceKnown = !course.isPlaceholder && course.price
  const formats = (course.formats ?? []).map((f) => FORMAT_LABEL[f]).filter(Boolean).join(', ')
  return {
    title: `${course.title} в Краснодаре: курсы${priceKnown ? `, цена от ${course.price!.toLocaleString('ru-RU')} ₽` : ''}`,
    description: `Курсы по предмету «${subject.title}», ${course.title} в Краснодаре.${formats ? ` Формат: ${formats}.` : ''} Пробное занятие.`,
  }
}

export type Crumb = { name: string; href: string }

/** Элементы с заглушкой в [] в разметку не попадают (на странице крошки остаются); меньше двух элементов — разметки нет. */
export function breadcrumbJsonLd(all: Crumb[]) {
  const items = all.filter((c) => !hasTodo(c.name))
  if (items.length < 2) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${SITE_URL}${c.href}` })),
  }
}

/** Предложения без заглушек в []. */
const cleanSentences = (text: string) =>
  text
    .split(/(?<=[.!?])\s+/)
    .filter((x) => !hasTodo(x))
    .join(' ')

export function courseJsonLd(course: Course, path: string) {
  const description = cleanSentences(lexicalToText(course.description))
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    url: `${SITE_URL}${path}`,
    inLanguage: 'ru',
    ...(description && { description }),
    provider: { '@type': 'EducationalOrganization', '@id': `${SITE_URL}/#organization`, url: SITE_URL },
    ...(!course.isPlaceholder &&
      course.price && {
        offers: {
          '@type': 'Offer',
          price: course.price,
          priceCurrency: 'RUB',
          category: priceUnitLabel(course.priceUnit),
          url: `${SITE_URL}${path}`,
        },
      }),
  }
}

export function collectionJsonLd(name: string, path: string, description?: string | null, items?: { name: string; href: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    url: `${SITE_URL}${path}`,
    ...(description && !hasTodo(description) && { description }),
    ...(items?.length && {
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, url: `${SITE_URL}${it.href}` })),
      },
    }),
  }
}

/** FAQPage: пары с заглушками в [] не выводятся; без пар вернёт null. */
export function faqJsonLd(faq: Faq[]) {
  const entities = faq
    .map((f) => ({ q: f.question, a: lexicalToText(f.answer) }))
    .filter((x) => !hasTodo(x.q) && !hasTodo(x.a))
    .map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } }))
  if (entities.length === 0) return null
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: entities }
}

type MediaLike = { url?: string | null } | number | null | undefined
const abs = (m: MediaLike) => {
  const u = m && typeof m === 'object' ? m.url : null
  return u ? (u.startsWith('http') ? u : `${SITE_URL}${u}`) : null
}

/** Person: без заглушек в []. Если ФИО — заглушка, возвращает null. */
export function personJsonLd(t: Teacher, path: string) {
  const ok = (v?: string | null): v is string => !!v && !hasTodo(v)
  if (!ok(t.fullName)) return null
  const subjects = (t.subjects ?? []).map((s) => (typeof s === 'object' ? s.title : '')).filter(ok)
  const alumni = (t.education ?? []).map((e) => e.institution).filter(ok)
  const creds = (t.diplomas ?? []).filter((d) => ok(d.title))
  const image = abs(t.photo)
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${SITE_URL}${path}#person`,
    name: t.fullName,
    url: `${SITE_URL}${path}`,
    ...(ok(t.position) && { jobTitle: t.position }),
    worksFor: { '@type': 'EducationalOrganization', '@id': `${SITE_URL}/#organization`, url: SITE_URL },
    ...(subjects.length > 0 && { knowsAbout: subjects }),
    ...(alumni.length > 0 && { alumniOf: alumni.map((name) => ({ '@type': 'EducationalOrganization', name })) }),
    ...(creds.length > 0 && {
      hasCredential: creds.map((d) => ({
        '@type': 'EducationalOccupationalCredential',
        name: d.title,
        credentialCategory: 'certificate',
        ...(ok(d.issuedBy) && { recognizedBy: { '@type': 'Organization', name: d.issuedBy } }),
        ...(abs(d.file) && { url: abs(d.file) }),
      })),
    }),
    ...(image && { image }),
  }
}
