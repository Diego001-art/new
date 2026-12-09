import { cache } from 'react'
import type { Course, Faq, Review, Subject, Teacher } from '../payload-types'
import { getPayloadClient } from './payload'
import { isDev } from './site'

/**
 * Данные страниц предметов и курсов.
 * Публикуется только _status=published; пока всё в черновиках, в dev показываем seed-заглушки (как на главной), в prod их нет.
 */
const subjectWhere = (extra: object = {}) => ({ and: [...(isDev ? [] : [{ _status: { equals: 'published' } }]), extra] }) as never
const courseWhere = (extra: object = {}) => subjectWhere(extra)

const idOf = (v: unknown): number | null => (typeof v === 'number' ? v : v && typeof v === 'object' ? (v as { id: number }).id : null)

export const getSubjects = cache(async (): Promise<Subject[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'subjects', where: subjectWhere(), sort: 'order', limit: 50, depth: 0 })
  return res.docs
})

export const getSubject = cache(async (slug: string): Promise<Subject | null> => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'subjects', where: subjectWhere({ slug: { equals: slug } }), limit: 1, depth: 1 })
  return res.docs[0] ?? null
})

export const getCoursesOfSubject = cache(async (subjectId: number): Promise<Course[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'courses',
    where: courseWhere({ subject: { equals: subjectId } }),
    sort: 'order',
    limit: 20,
    depth: 1,
  })
  return res.docs
})

export const getAllCourses = cache(async (): Promise<Course[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'courses', where: courseWhere(), sort: 'order', limit: 100, depth: 1 })
  return res.docs
})

export const getCourse = cache(async (subjectSlug: string, level: string): Promise<{ subject: Subject; course: Course } | null> => {
  const subject = await getSubject(subjectSlug)
  if (!subject) return null
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'courses',
    where: courseWhere({ and: [{ subject: { equals: subject.id } }, { slug: { equals: level } }] }),
    limit: 1,
    depth: 1,
  })
  return res.docs[0] ? { subject, course: res.docs[0] } : null
})

const teacherBase = [{ _status: { equals: 'published' } }, { isPublished: { equals: true } }]

export const getTeachersOfSubject = cache(async (subjectId: number): Promise<Teacher[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'teachers',
    where: { and: [...teacherBase, { subjects: { contains: subjectId } }] } as never,
    limit: 8,
    depth: 1,
  })
  return res.docs
})

export const getTeachersOfCourse = cache(async (course: Course): Promise<Teacher[]> => {
  const ids = (course.teachers ?? []).map(idOf).filter((x): x is number => x != null)
  if (ids.length === 0) return []
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'teachers',
    where: { and: [...teacherBase, { id: { in: ids } }] } as never,
    limit: 4,
    depth: 1,
  })
  return res.docs
})

export const getReviewsOfCourse = cache(async (courseId: number): Promise<Review[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'reviews',
    where: { and: [{ status: { equals: 'published' } }, { course: { equals: courseId } }] },
    sort: '-reviewDate',
    limit: 3,
    depth: 1,
  })
  return res.docs
})

export const getFaqOf = cache(async (kind: 'subjects' | 'courses', id: number): Promise<Faq[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'faq',
    where: { [kind]: { contains: id } } as never,
    sort: 'order',
    limit: 20,
  })
  return res.docs
})

/** Короткие подписи уровней для чипов и ссылок. */
export const LEVEL_SHORT: Record<string, string> = {
  '1-4-klass': '1–4 класс',
  '5-9-klass': '5–9 класс',
  '10-11-klass': '10–11 класс',
  oge: 'ОГЭ',
  ege: 'ЕГЭ',
  'ege-profil': 'ЕГЭ профиль',
  'ege-baza': 'ЕГЭ база',
}
export const levelShort = (c: Course) => LEVEL_SHORT[c.level] ?? c.title

export const courseKey = (c: Course, subjectSlug: string) => `${subjectSlug}/${c.slug}`
export const courseHref = (subjectSlug: string, c: Course) => `/predmety/${subjectSlug}/${c.slug}`

/** Ближайшая дата старта группы курса из расписания (если есть). */
export const getNextStart = cache(async (courseId: number): Promise<string | null> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'schedule',
    where: {
      and: [
        { course: { equals: courseId } },
        { isActive: { equals: true } },
        { startDate: { greater_than_equal: new Date().toISOString() } },
      ],
    },
    sort: 'startDate',
    limit: 1,
    depth: 0,
  })
  return res.docs[0]?.startDate ?? null
})
