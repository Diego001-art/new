import type { CollectionBeforeChangeHook } from 'payload'

const BASE: Record<string, (slug: string, doc: Record<string, unknown>) => string | null> = {
  subjects: (s) => `/predmety/${s}`,
  teachers: (s) => `/uchitelya/${s}`,
  posts: (s) => `/blog/${s}`,
  courses: (s, d) => {
    const subj = d.subject as { slug?: string } | undefined
    return subj?.slug ? `/predmety/${subj.slug}/${s}` : null
  },
}

/** Заготовка: при смене slug у опубликованного документа создаёт 301 в коллекции redirects. */
export const redirectOnSlugChange =
  (collection: string): CollectionBeforeChangeHook =>
  async ({ data, originalDoc, req }) => {
    if (!originalDoc || originalDoc._status !== 'published' || !data.slug || data.slug === originalDoc.slug)
      return data
    const build = BASE[collection]
    const from = build?.(originalDoc.slug, originalDoc)
    const to = build?.(data.slug, originalDoc)
    if (from && to) {
      try {
        await req.payload.create({
          collection: 'redirects',
          data: { from, to: { type: 'custom', url: to } },
          req,
        } as never)
      } catch (e) {
        req.payload.logger.warn(`redirectOnSlugChange: ${String(e)}`)
      }
    }
    return data
  }
