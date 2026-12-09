import { cache } from 'react'
import type { Course, Post, Review, Teacher } from '../payload-types'
import { getPayloadClient } from './payload'
import { isDev } from './site'

/**
 * Учителя: только опубликованные и проверенные (isPublished). Как и в каталоге, в dev показываем seed-заглушки.
 */
export const teacherWhere = (extra: object = {}) =>
  ({ and: [...(isDev ? [] : [{ _status: { equals: 'published' } }, { isPublished: { equals: true } }]), extra] }) as never

export const getAllTeachers = cache(async (): Promise<Teacher[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'teachers', where: teacherWhere(), sort: 'fullName', limit: 100, depth: 1 })
  return res.docs
})

export const getTeacher = cache(async (slug: string): Promise<Teacher | null> => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'teachers', where: teacherWhere({ slug: { equals: slug } }), limit: 1, depth: 2 })
  return res.docs[0] ?? null
})

export const getCoursesOfTeacher = cache(async (teacherId: number): Promise<Course[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'courses',
    where: {
      and: [...(isDev ? [] : [{ _status: { equals: 'published' } }]), { teachers: { contains: teacherId } }],
    } as never,
    sort: 'order',
    limit: 20,
    depth: 1,
  })
  return res.docs
})

export const getReviewsOfTeacher = cache(async (teacherId: number): Promise<Review[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'reviews',
    where: { and: [{ status: { equals: 'published' } }, { teacher: { equals: teacherId } }] },
    sort: '-reviewDate',
    limit: 6,
    depth: 1,
  })
  return res.docs
})

export const getPostsOfTeacher = cache(async (teacherId: number): Promise<Post[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'posts',
    where: { and: [{ _status: { equals: 'published' } }, { author: { equals: teacherId } }] } as never,
    sort: '-publishedAt',
    limit: 3,
    depth: 1,
  })
  return res.docs
})

export const yearsWord = (n: number): string => {
  const m10 = n % 10
  const m100 = n % 100
  if (m10 === 1 && m100 !== 11) return 'год'
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'года'
  return 'лет'
}
