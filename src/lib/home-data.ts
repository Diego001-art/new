import type { Course, Faq, Review, Subject, Teacher } from '../payload-types'
import { getPayloadClient } from './payload'
import { isDev } from './site'

/** Курсы для карточек и select. Опубликованные; если их нет, то в dev показываем seed-черновики, в prod блок скрыт. */
export async function getCourses(): Promise<Course[]> {
  const payload = await getPayloadClient()
  const published = await payload.find({
    collection: 'courses',
    where: { _status: { equals: 'published' } },
    sort: 'order',
    limit: 100,
    depth: 1,
  })
  if (published.docs.length > 0 || !isDev) return published.docs
  const drafts = await payload.find({ collection: 'courses', sort: 'order', limit: 100, depth: 1 })
  return drafts.docs
}

/** Предметы для карточек на главной: опубликованные (в dev при их отсутствии seed-черновики). */
export async function getHomeSubjects(): Promise<Subject[]> {
  const payload = await getPayloadClient()
  const published = await payload.find({ collection: 'subjects', where: { _status: { equals: 'published' } }, sort: 'order', limit: 50, depth: 1 })
  if (published.docs.length > 0 || !isDev) return published.docs
  return (await payload.find({ collection: 'subjects', sort: 'order', limit: 50, depth: 1 })).docs
}

export async function getTeachers(): Promise<Teacher[]> {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'teachers',
    where: { and: [{ _status: { equals: 'published' } }, { isPublished: { equals: true } }] },
    limit: 3,
    depth: 1,
  })
  return res.docs
}

export async function getReviews(): Promise<Review[]> {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'reviews',
    where: { status: { equals: 'published' } },
    sort: '-reviewDate',
    limit: 3,
    depth: 1,
  })
  return res.docs
}

/** У FAQ нет привязки к главной, поэтому берём топ-4 общих вопросов по порядку. */
export async function getFaq(): Promise<Faq[]> {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'faq',
    where: { and: [{ scope: { equals: 'global' } }, { published: { not_equals: false } }] },
    sort: 'order',
    limit: 4,
  })
  return res.docs
}

export const subjectOf = (c: Course): Subject | null =>
  c.subject && typeof c.subject === 'object' ? c.subject : null
