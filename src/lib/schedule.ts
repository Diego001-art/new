import { cache } from 'react'
import type { Course } from '../payload-types'
import { getAllCourses, levelShort } from './catalog'
import { getPayloadClient } from './payload'
import { isDev, isTodo } from './site'
import { getAllTeachers } from './teachers'
import { subjectOf } from './home-data'

/** Слот для клиента: только публичные поля (ссылка на онлайн не передаётся). */
export type Slot = {
  id: number
  day: string
  start: string | null
  end: string | null
  courseKey: string
  courseTitle: string
  coursePath: string
  subject: string
  subjectTitle: string
  level: string
  levelTitle: string
  place: 'office' | 'online'
  room: string | null
  seatsFree: number | null
  group: string | null
  teacher: { name: string; href: string | null } | null
}

/**
 * Расписание: активные слоты. Слоты-заглушки (isPlaceholder) показываются только в dev, время в них скрыто.
 * Курсы и учителя берутся теми же выборками, что и каталог (в prod только опубликованные).
 */
export const getSlots = cache(async (): Promise<Slot[]> => {
  const payload = await getPayloadClient()
  const [courses, teachers, res] = await Promise.all([
    getAllCourses(),
    getAllTeachers(),
    payload.find({
      collection: 'schedule',
      where: { and: [{ isActive: { equals: true } }, ...(isDev ? [] : [{ isPlaceholder: { not_equals: true } }])] },
      sort: 'timeStart',
      limit: 500,
      depth: 0,
    }),
  ])
  const cMap = new Map<number, Course>(courses.map((c) => [c.id, c]))
  const tMap = new Map(teachers.map((t) => [t.id, t]))
  const out: Slot[] = []
  for (const s of res.docs) {
    const course = cMap.get(s.course as number)
    const subj = course ? subjectOf(course) : null
    if (!course || !subj) continue
    const t = tMap.get(s.teacher as number)
    const hidden = !!s.isPlaceholder
    out.push({
      id: s.id,
      day: s.dayOfWeek,
      start: hidden ? null : s.timeStart,
      end: hidden ? null : s.timeEnd,
      courseKey: `${subj.slug}/${course.slug}`,
      courseTitle: course.title,
      coursePath: `/predmety/${subj.slug}/${course.slug}`,
      subject: subj.slug,
      subjectTitle: subj.title,
      level: course.slug,
      levelTitle: levelShort(course),
      place: s.place,
      room: s.room ?? null,
      seatsFree: hidden ? null : s.seatsFree,
      group: s.groupLabel ?? null,
      teacher: t ? { name: t.fullName, href: t.slug && !isTodo(t.fullName) ? `/uchitelya/${t.slug}` : isDev ? `/uchitelya/${t.slug}` : null } : null,
    })
  }
  return out
})
