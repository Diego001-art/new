import { cache } from 'react'
import type { Course, Faq, Post, Review } from '../payload-types'
import { getPayloadClient } from './payload'
import { isDev } from './site'

const idOf = (v: unknown): number | null => (typeof v === 'number' ? v : v && typeof v === 'object' ? (v as { id: number }).id : null)

/** Публично: опубликовано и publishedAt не в будущем. В dev видны и черновики (seed), как у курсов. */
export const postWhere = (extra: object = {}) =>
  ({
    and: [...(isDev ? [] : [{ _status: { equals: 'published' } }, { publishedAt: { less_than_equal: new Date().toISOString() } }]), extra],
  }) as never

export const getAllPosts = cache(async (): Promise<Post[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'posts', where: postWhere(), sort: '-publishedAt', limit: 500, depth: 1 })
  return res.docs
})

export const getPost = cache(async (slug: string): Promise<Post | null> => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'posts', where: postWhere({ slug: { equals: slug } }), limit: 1, depth: 2 })
  return res.docs[0] ?? null
})

export const getMorePosts = cache(async (post: Post): Promise<Post[]> => {
  const payload = await getPayloadClient()
  const same = await payload.find({
    collection: 'posts',
    where: postWhere({ and: [{ category: { equals: post.category } }, { id: { not_equals: post.id } }] }),
    sort: '-publishedAt',
    limit: 3,
    depth: 1,
  })
  if (same.docs.length >= 3) return same.docs
  const rest = await payload.find({
    collection: 'posts',
    where: postWhere({ and: [{ id: { not_in: [post.id, ...same.docs.map((p) => p.id)] } }] }),
    sort: '-publishedAt',
    limit: 3 - same.docs.length,
    depth: 1,
  })
  return [...same.docs, ...rest.docs]
})

/** Статьи по теме: сначала с relatedCourses/author, затем по relatedSubjects; до 3, без повторов. */
export const getRelatedPosts = cache(async (opts: { courseId?: number; subjectIds?: number[]; authorId?: number }): Promise<Post[]> => {
  const payload = await getPayloadClient()
  const found: Post[] = []
  const take = async (cond: object) => {
    if (found.length >= 3) return
    const res = await payload.find({
      collection: 'posts',
      where: postWhere({ and: [cond, ...(found.length ? [{ id: { not_in: found.map((p) => p.id) } }] : [])] }),
      sort: '-publishedAt',
      limit: 3 - found.length,
      depth: 1,
    })
    found.push(...res.docs)
  }
  if (opts.courseId) await take({ relatedCourses: { contains: opts.courseId } })
  if (opts.authorId) await take({ author: { equals: opts.authorId } })
  for (const id of opts.subjectIds ?? []) await take({ relatedSubjects: { contains: id } })
  return found
})

export const getPublishedReviews = cache(async (): Promise<Review[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'reviews',
    where: { status: { equals: 'published' } },
    sort: '-reviewDate',
    limit: 1000,
    depth: 1,
  })
  return res.docs
})

export const getFaqPageItems = cache(async (): Promise<Faq[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'faq', where: { and: [{ showOnFaqPage: { equals: true } }, { published: { not_equals: false } }] }, sort: 'order', limit: 500, depth: 0 })
  return res.docs
})

/** К привязанным вопросам добавляем 2 общих, если привязанных меньше 4. */
export const withGlobalFaq = cache(async (linked: Faq[]): Promise<Faq[]> => {
  if (linked.length >= 4) return linked
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'faq',
    where: { and: [{ scope: { equals: 'global' } }, { published: { not_equals: false } }, ...(linked.length ? [{ id: { not_in: linked.map((f) => f.id) } }] : [])] },
    sort: 'order',
    limit: 2,
    depth: 0,
  })
  return [...linked, ...res.docs]
})

export const subjectIdsOfCourse = (c: Course): number[] => {
  const id = idOf(c.subject)
  return id ? [id] : []
}
export { idOf }
