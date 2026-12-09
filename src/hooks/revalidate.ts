import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'

/** Пути из таблицы URL (ARCHITECTURE.md, раздел 2), зависящие от коллекции. */
type Doc = { slug?: string; subject?: unknown; level?: string }

const subjectSlug = (doc: Doc): string | undefined => {
  const s = doc.subject
  return s && typeof s === 'object' && 'slug' in s ? (s as { slug: string }).slug : undefined
}

export const pathsFor = (collection: string, doc: Doc): string[] => {
  switch (collection) {
    case 'subjects':
      return ['/', '/predmety', ...(doc.slug ? [`/predmety/${doc.slug}`] : [])]
    case 'courses': {
      const s = subjectSlug(doc)
      return ['/', '/predmety', '/ceny', ...(s ? [`/predmety/${s}`, `/predmety/${s}/${doc.slug}`] : [])]
    }
    case 'teachers':
      return ['/', '/uchitelya', ...(doc.slug ? [`/uchitelya/${doc.slug}`] : []), '/raspisanie']
    case 'schedule':
      return ['/raspisanie']
    case 'reviews':
      return ['/', '/otzyvy']
    case 'posts':
      return ['/blog', ...(doc.slug ? [`/blog/${doc.slug}`] : [])]
    case 'faq':
      return ['/faq']
    default:
      return []
  }
}

const run = (collection: string, doc: Doc, context: Record<string, unknown> | undefined) => {
  if (context?.disableRevalidate) return
  for (const p of pathsFor(collection, doc)) revalidatePath(p)
  revalidateTag(collection, 'max')
}

export const revalidateAfterChange =
  (collection: string): CollectionAfterChangeHook =>
  ({ doc, req: { context } }) => {
    // draft-версии на сайт не попадают
    if (doc?._status && doc._status !== 'published') return doc
    try {
      run(collection, doc, context)
    } catch {
      // вне контекста Next (seed, CLI) ревалидация недоступна
    }
    return doc
  }

export const revalidateAfterDelete =
  (collection: string): CollectionAfterDeleteHook =>
  ({ doc, req: { context } }) => {
    try {
      run(collection, doc, context)
    } catch {}
    return doc
  }

/** Глобал PricingPage влияет только на /ceny. */
export const revalidatePricing: GlobalAfterChangeHook = ({ doc, req: { context } }) => {
  if (context?.disableRevalidate) return doc
  try {
    revalidatePath('/ceny')
    revalidateTag('pricing-page', 'max')
  } catch {}
  return doc
}

/** Глобалы: SiteSettings влияет на всё сайт целиком. */
export const revalidateGlobal =
  (slug: string): GlobalAfterChangeHook =>
  ({ doc, req: { context } }) => {
    if (context?.disableRevalidate) return doc
    try {
      for (const p of ['/', '/kontakty', '/ceny', '/politika-konfidencialnosti', '/soglasie-na-obrabotku'])
        revalidatePath(p)
      revalidateTag(slug, 'max')
    } catch {}
    return doc
  }
