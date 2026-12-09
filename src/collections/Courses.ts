import type { CollectionConfig } from 'payload'
import { isAdminOrEditor, publishedOrStaff } from '../access'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { isPlaceholderField } from '../fields/placeholder'
import { FORMATS, LEVELS, PRICE_UNITS } from '../lib/constants'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'
import { redirectOnSlugChange } from '../hooks/redirectOnSlugChange'

const posInt = (v: number | null | undefined) =>
  v == null || (Number.isInteger(v) && v > 0) ? true : 'Целое число > 0'

export const Courses: CollectionConfig = {
  slug: 'courses',
  labels: { singular: 'Курс', plural: 'Курсы' },
  admin: { useAsTitle: 'title', group: 'Контент', defaultColumns: ['title', 'subject', 'level', 'price', '_status'] },
  versions: { drafts: true },
  defaultSort: 'order',
  indexes: [{ fields: ['subject', 'slug'], unique: true }],
  access: { read: publishedOrStaff, create: isAdminOrEditor, update: isAdminOrEditor, delete: isAdminOrEditor },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        // slug курса = значение level
        if (data && data.level && !data.slug) data.slug = data.level
        return data
      },
    ],
    beforeChange: [redirectOnSlugChange('courses')],
    afterChange: [revalidateAfterChange('courses')],
    afterDelete: [revalidateAfterDelete('courses')],
  },
  fields: [
    { name: 'title', type: 'text', label: 'Название', required: true, minLength: 5, maxLength: 100 },
    slugField('level', { unique: false }),
    { name: 'h1', type: 'text', label: 'Заголовок H1', admin: { description: 'Пусто — берётся название курса' } },
    { name: 'shortDescription', type: 'textarea', label: 'Краткое описание (карточка)', maxLength: 200 },
    { name: 'subject', type: 'relationship', relationTo: 'subjects', hasMany: false, required: true, label: 'Предмет' },
    { name: 'level', type: 'select', label: 'Уровень', required: true, options: [...LEVELS] },
    {
      name: 'levelKind',
      type: 'select',
      label: 'Тип уровня',
      required: true,
      options: [
        { label: 'Класс', value: 'class' },
        { label: 'Экзамен', value: 'exam' },
      ],
    },
    {
      name: 'formats',
      type: 'select',
      hasMany: true,
      label: 'Форматы',
      required: true,
      options: [...FORMATS],
      validate: (v: unknown) => (Array.isArray(v) && v.length >= 1 ? true : 'Выберите хотя бы один формат'),
    },
    {
      name: 'price',
      type: 'number',
      label: 'Цена, руб.',
      required: true,
      min: 1,
      validate: posInt,
      admin: { description: 'При isPlaceholder=true выводится [Цена]' },
    },
    {
      name: 'priceUnit',
      type: 'select',
      label: 'Единица цены',
      required: true,
      defaultValue: 'lesson',
      options: [...PRICE_UNITS],
    },
    {
      name: 'pricesByFormat',
      type: 'array',
      label: 'Цены по форматам',
      fields: [
        { name: 'format', type: 'select', label: 'Формат', required: true, options: [...FORMATS] },
        { name: 'price', type: 'number', label: 'Цена', required: true, min: 1, validate: posInt },
      ],
    },
    { name: 'trialAvailable', type: 'checkbox', label: 'Пробное занятие', defaultValue: true },
    {
      name: 'duration',
      type: 'group',
      label: 'Длительность',
      fields: [
        { name: 'lessonMinutes', type: 'number', label: 'Минут в занятии', required: true, min: 30, max: 180 },
        { name: 'lessonsPerWeek', type: 'number', label: 'Занятий в неделю', min: 1, max: 7 },
        { name: 'courseMonths', type: 'number', label: 'Месяцев в курсе', min: 1, max: 12 },
      ],
    },
    {
      name: 'groupSizeMax',
      type: 'number',
      label: 'Максимум в группе',
      min: 1,
      max: 30,
      validate: (v: number | null | undefined) =>
        v == null || (Number.isInteger(v) && v >= 1 && v <= 30) ? true : 'Целое число 1–30',
    },
    { name: 'description', type: 'richText', label: 'Описание (вводный SEO-текст)', required: true },
    {
      name: 'audience',
      type: 'array',
      label: 'Для кого',
      fields: [{ name: 'text', type: 'text', label: 'Пункт', required: true }],
    },
    {
      name: 'programme',
      type: 'array',
      label: 'Программа',
      fields: [
        { name: 'title', type: 'text', label: 'Заголовок', required: true },
        { name: 'text', type: 'textarea', label: 'Текст' },
      ],
    },
    {
      name: 'formatInfo',
      type: 'array',
      label: 'Формат и цена (строки)',
      admin: { description: 'Пока данные не подтверждены, значения в [] выводятся как заглушки.' },
      fields: [{ name: 'text', type: 'text', label: 'Строка', required: true }],
    },
    {
      name: 'steps',
      type: 'array',
      label: 'Как начать (шаги)',
      fields: [{ name: 'text', type: 'text', label: 'Шаг', required: true }],
    },
    { name: 'result', type: 'textarea', label: 'Результат' },
    { name: 'teachers', type: 'relationship', relationTo: 'teachers', hasMany: true, label: 'Учителя' },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Обложка курса', admin: { description: 'Необязательно. Горизонтальное фото 3:2, реальное, без нейросетевых артефактов' } },
    {
      name: 'districts',
      type: 'array',
      label: 'Районы Краснодара',
      fields: [{ name: 'name', type: 'text', label: 'Район', required: true }],
    },
    { name: 'faq', type: 'relationship', relationTo: 'faq', hasMany: true, label: 'FAQ' },
    isPlaceholderField,
    { name: 'order', type: 'number', label: 'Порядок', defaultValue: 0 },
    seoField,
  ],
}
