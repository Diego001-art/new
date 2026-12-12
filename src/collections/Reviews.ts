import type { CollectionConfig, Validate } from 'payload'
import { isAdminOrEditor, reviewsPublicRead } from '../access'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

export const Reviews: CollectionConfig = {
  slug: 'reviews',
  labels: { singular: 'Отзыв', plural: 'Отзывы' },
  admin: { useAsTitle: 'authorName', group: 'Контент', defaultColumns: ['authorName', 'rating', 'status', 'reviewDate'] },
  access: { read: reviewsPublicRead, create: isAdminOrEditor, update: isAdminOrEditor, delete: isAdminOrEditor },
  hooks: {
    afterChange: [revalidateAfterChange('reviews')],
    afterDelete: [revalidateAfterDelete('reviews')],
  },
  fields: [
    { name: 'authorName', type: 'text', label: 'Автор', required: true, minLength: 2, maxLength: 60 },
    {
      name: 'authorRole',
      type: 'select',
      label: 'Роль автора',
      required: true,
      options: [
        { label: 'Ученик', value: 'student' },
        { label: 'Родитель', value: 'parent' },
      ],
    },
    { name: 'course', type: 'relationship', relationTo: 'courses', label: 'Курс' },
    {
      name: 'teacher',
      type: 'relationship',
      relationTo: 'teachers',
      label: 'Учитель',
      validate: ((v, { siblingData }) =>
        v || (siblingData as { course?: unknown }).course ? true : 'Укажите курс или учителя') as Validate,
    },
    { name: 'text', type: 'textarea', label: 'Текст', required: true, minLength: 30, maxLength: 2000 },
    {
      name: 'rating',
      type: 'number',
      label: 'Оценка',
      required: true,
      min: 1,
      max: 5,
      validate: (v: number | null | undefined) => (v != null && Number.isInteger(v) && v >= 1 && v <= 5 ? true : 'Целое 1–5'),
    },
    {
      name: 'reviewDate',
      type: 'date',
      label: 'Дата отзыва',
      required: true,
      validate: (v: unknown) => (v && new Date(v as string) > new Date() ? 'Дата не может быть в будущем' : true),
    },
    {
      name: 'source',
      type: 'select',
      label: 'Источник',
      options: [
        { label: 'Сайт', value: 'site' },
        { label: 'Яндекс', value: 'yandex' },
        { label: '2ГИС', value: '2gis' },
        { label: 'Google', value: 'google' },
        { label: 'ВКонтакте', value: 'vk' },
      ],
    },
    {
      name: 'sourceUrl',
      type: 'text',
      label: 'Ссылка на оригинал',
      validate: (v: string | null | undefined) => (!v || /^https?:\/\/\S+$/.test(v) ? true : 'Нужен URL'),
    },
    {
      name: 'status',
      type: 'select',
      label: 'Статус',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'На модерации', value: 'pending' },
        { label: 'Опубликован', value: 'published' },
        { label: 'Отклонён', value: 'rejected' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'consent', type: 'checkbox', label: 'Согласие автора на публикацию' },
    { name: 'isSample', type: 'checkbox', label: 'Образец (не настоящий отзыв)', defaultValue: false },
  ],
}
