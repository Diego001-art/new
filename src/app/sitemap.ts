import type { MetadataRoute } from 'next'
import { NOINDEX_SITE, SITE_URL } from '../lib/constants'
import { getPayloadClient } from '../lib/payload'

/** Раз в час; публикация/снятие страниц подхватывается при следующей регенерации. */
export const revalidate = 3600

type Entry = MetadataRoute.Sitemap[number]
type Doc = { slug?: string | null; updatedAt?: string | null; seo?: { noindex?: boolean | null } | null }

const PUBLISHED = { _status: { equals: 'published' } }
const idx = <T extends Doc>(docs: T[]) => docs.filter((d) => d.slug && !d.seo?.noindex)
const latest = (docs: { updatedAt?: string | null }[]) =>
  docs.map((d) => d.updatedAt).filter((x): x is string => !!x).sort().at(-1)

// Постоянные разделы; служебная /spasibo (noindex) сюда не входит. Пагинация /page/N не включается.
const STATIC = ['/predmety', '/uchitelya', '/ceny', '/raspisanie', '/blog', '/otzyvy', '/faq', '/kontakty', '/politika-konfidencialnosti', '/politika-cookie', '/soglasie-na-obrabotku']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (NOINDEX_SITE && process.env.EXPORT_STATIC !== '1') return []
  const entry = (path: string, lastModified?: string | null): Entry => ({
    url: `${SITE_URL}${path}`,
    ...(lastModified && { lastModified }),
  })
  try {
    const payload = await getPayloadClient()
    const find = async (collection: 'subjects' | 'courses' | 'teachers' | 'posts', extra: object[] = [], depth = 0) =>
      (
        await payload.find({
          collection,
          where: { and: [PUBLISHED, ...extra] } as never,
          limit: 1000,
          depth,
          pagination: false,
        })
      ).docs as unknown as (Doc & { subject?: { slug?: string } | number | null })[]
    const [subjects, courses, teachers, posts] = await Promise.all([
      find('subjects'),
      find('courses', [], 1),
      find('teachers', [{ isPublished: { equals: true } }]),
      find('posts', [{ publishedAt: { less_than_equal: new Date().toISOString() } }]),
    ])
    const s = idx(subjects)
    const c = idx(courses).filter((x) => typeof x.subject === 'object' && x.subject?.slug)
    const t = idx(teachers)
    const p = idx(posts)
    const lastOf: Record<string, string | undefined> = {
      '/predmety': latest([...s, ...c]),
      '/uchitelya': latest(t),
      '/blog': latest(p),
    }
    return [
      entry('/', latest([...s, ...c, ...t, ...p])),
      ...STATIC.map((path) => entry(path, lastOf[path])),
      ...s.map((x) => entry(`/predmety/${x.slug}`, x.updatedAt)),
      ...c.map((x) => entry(`/predmety/${(x.subject as { slug: string }).slug}/${x.slug}`, x.updatedAt)),
      ...t.map((x) => entry(`/uchitelya/${x.slug}`, x.updatedAt)),
      ...p.map((x) => entry(`/blog/${x.slug}`, x.updatedAt)),
    ]
  } catch {
    // БД недоступна (например, при сборке): отдаём хотя бы статичные разделы
    return ['/', ...STATIC].map((path) => entry(path))
  }
}
