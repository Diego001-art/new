import type { CollectionConfig, Validate } from 'payload'
import { isAdminOrEditor } from '../access'
import { DAYS, TIME_RE } from '../lib/constants'
import { isPlaceholderField } from '../fields/placeholder'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3))
const idOf = (v: unknown): string | number | undefined =>
  v && typeof v === 'object' ? (v as { id: string | number }).id : (v as string | number | undefined)

const timeValidate: Validate = (v) =>
  typeof v === 'string' && TIME_RE.test(v) ? true : 'Формат HH:mm (00:00–23:59)'

export const Schedule: CollectionConfig = {
  slug: 'schedule',
  labels: { singular: 'Занятие в расписании', plural: 'Расписание' },
  admin: { useAsTitle: 'groupLabel', group: 'Контент', defaultColumns: ['course', 'teacher', 'dayOfWeek', 'timeStart', 'seatsFree'] },
  access: {
    read: ({ req: { user } }) => (user ? true : { isActive: { equals: true } }),
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: {
    afterChange: [revalidateAfterChange('schedule')],
    afterDelete: [revalidateAfterDelete('schedule')],
    beforeValidate: [
      async ({ data, req, originalDoc }) => {
        const d = { ...originalDoc, ...data }
        if (!d?.teacher || !d?.dayOfWeek || !d?.timeStart || !d?.timeEnd) return data
        if (!TIME_RE.test(d.timeStart) || !TIME_RE.test(d.timeEnd)) return data
        const res = await req.payload.find({
          collection: 'schedule',
          where: {
            and: [
              { teacher: { equals: idOf(d.teacher) } },
              { dayOfWeek: { equals: d.dayOfWeek } },
              ...(originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : []),
            ],
          },
          limit: 100,
          depth: 0,
          req,
        })
        const s = toMin(d.timeStart)
        const e = toMin(d.timeEnd)
        for (const o of res.docs as { timeStart: string; timeEnd: string }[]) {
          if (s < toMin(o.timeEnd) && toMin(o.timeStart) < e)
            throw new Error('Пересечение по времени с другим занятием этого учителя')
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'course', type: 'relationship', relationTo: 'courses', required: true, label: 'Курс' },
    {
      name: 'teacher',
      type: 'relationship',
      relationTo: 'teachers',
      required: true,
      label: 'Учитель',
      validate: (async (value, { siblingData, req }) => {
        if (!value) return 'Обязательное поле'
        const courseId = idOf((siblingData as { course?: unknown }).course)
        if (!courseId || !req?.payload) return true
        try {
          const course = await req.payload.findByID({ collection: 'courses', id: courseId, depth: 0, draft: true })
          const ids = ((course.teachers ?? []) as unknown[]).map(idOf)
          return ids.includes(idOf(value)) ? true : 'Учитель должен входить в список учителей курса'
        } catch {
          return true
        }
      }) as Validate,
    },
    { name: 'dayOfWeek', type: 'select', label: 'День недели', required: true, options: [...DAYS] },
    { name: 'timeStart', type: 'text', label: 'Начало (HH:mm)', required: true, validate: timeValidate },
    {
      name: 'timeEnd',
      type: 'text',
      label: 'Окончание (HH:mm)',
      required: true,
      validate: ((v, { siblingData }) => {
        const ok = timeValidate(v, { siblingData } as never)
        if (ok !== true) return ok
        const st = (siblingData as { timeStart?: string }).timeStart
        return st && TIME_RE.test(st) && toMin(v as string) <= toMin(st) ? 'Окончание должно быть позже начала' : true
      }) as Validate,
    },
    {
      name: 'place',
      type: 'select',
      label: 'Место',
      required: true,
      options: [
        { label: 'Офис', value: 'office' },
        { label: 'Онлайн', value: 'online' },
      ],
    },
    {
      name: 'room',
      type: 'text',
      label: 'Кабинет',
      validate: ((v, { siblingData }) =>
        (siblingData as { place?: string }).place === 'office' && !v ? 'Кабинет обязателен для очных занятий' : true) as Validate,
    },
    {
      name: 'onlineLink',
      type: 'text',
      label: 'Ссылка на онлайн (не публикуется)',
      access: { read: ({ req: { user } }) => Boolean(user) },
      validate: (v: string | null | undefined) => (!v || /^https?:\/\/\S+$/.test(v) ? true : 'Нужен URL'),
    },
    { name: 'seatsTotal', type: 'number', label: 'Всего мест', min: 1 },
    {
      name: 'seatsFree',
      type: 'number',
      label: 'Свободных мест',
      required: true,
      min: 0,
      validate: ((v, { siblingData }) => {
        if (typeof v !== 'number' || !Number.isInteger(v) || v < 0) return 'Целое число ≥ 0'
        const t = (siblingData as { seatsTotal?: number }).seatsTotal
        return t != null && v > t ? 'Свободных мест не может быть больше общего числа' : true
      }) as Validate,
    },
    { name: 'groupLabel', type: 'text', label: 'Группа' },
    { name: 'startDate', type: 'date', label: 'Дата старта' },
    { name: 'isActive', type: 'checkbox', label: 'Активно', defaultValue: true },
    isPlaceholderField,
  ],
}
