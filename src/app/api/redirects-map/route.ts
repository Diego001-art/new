import { unstable_cache } from 'next/cache'
import { normalizePath as norm } from '../../../lib/paths'
import { getPayloadClient } from '../../../lib/payload'

export const dynamic = 'force-dynamic'

type Rule = { to: string; status: 301 | 302 }

const urlOf = (ref: { relationTo?: string; value?: unknown } | null | undefined): string | null => {
  const v = ref?.value as { slug?: string; subject?: { slug?: string } | number } | undefined
  if (!v || typeof v !== 'object' || !v.slug) return null
  switch (ref?.relationTo) {
    case 'subjects':
      return `/predmety/${v.slug}`
    case 'teachers':
      return `/uchitelya/${v.slug}`
    case 'posts':
      return `/blog/${v.slug}`
    case 'courses':
      return typeof v.subject === 'object' && v.subject?.slug ? `/predmety/${v.subject.slug}/${v.slug}` : null
    default:
      return null
  }
}

/** Карта {from: {to, status}}; кэш Data Cache с тегом 'redirects' (сбрасывается хуком коллекции) и TTL 60 с. */
const load = unstable_cache(
  async (): Promise<Record<string, Rule>> => {
    const payload = await getPayloadClient()
    const res = await payload.find({ collection: 'redirects', limit: 2000, depth: 2, pagination: false })
    const map: Record<string, Rule> = {}
    for (const r of res.docs as unknown as { from: string; type?: string; to?: { type?: string; url?: string; reference?: never } }[]) {
      const to = r.to?.type === 'reference' ? urlOf(r.to.reference) : r.to?.url
      if (!r.from || !to) continue
      const from = norm(r.from.startsWith('/') ? r.from : `/${r.from}`)
      if (from === norm(to)) continue
      map[from] = { to, status: r.type === '302' ? 302 : 301 }
    }
    return map
  },
  ['redirects-map'],
  { tags: ['redirects'], revalidate: 60 },
)

export async function GET() {
  try {
    return Response.json(await load(), { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return Response.json({}, { status: 503 })
  }
}
