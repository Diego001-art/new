import type { CollectionConfig, Where } from 'payload'
import { isAdminOrEditor, publishedOrStaff } from '../access'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'
import { redirectOnSlugChange } from '../hooks/redirectOnSlugChange'

const year = () => new Date().getFullYear()

export const Teachers: CollectionConfig = {
  slug: 'teachers',
  labels: { singular: 'Учитель', plural: 'Учителя' },
  admin: { useAsTitle: 'fullName', group: 'Контент', defaultColumns: ['fullName', 'position', 'isPublished', '_status'] },
  versions: { drafts: true },
  access: {
    read: ({ req: { user } }) =>
      user ? true : ({ and: [{ _status: { equals: 'published' } }, { isPublished: { equals: true } }] } as Where),
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: {
    beforeChange: [redirectOnSlugChange('teachers')],
    afterChange: [revalidateAfterChange('teachers')],
    afterDelete: [revalidateAfterDelete('teachers')],
  },
  fields: [
    { name: 'fullName', type: 'text', label: 'ФИО', required: true, minLength: 5, maxLength: 120 },
    slugField('fullName'),
    { name: 'photo', type: 'upload', relationTo: 'media', label: 'Фото', admin: { description: 'Необязательно до фотосессии: на сайте показывается заглушка.' } },
    { name: 'position', type: 'text', label: 'Должность' },
    {
      name: 'subjects',
      type: 'relationship',
      relationTo: 'subjects',
      hasMany: true,
      required: true,
      minRows: 1,
      label: 'Предметы',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'experienceYears',
          type: 'number',
          label: 'Стаж, лет',
          required: true,
          min: 0,
          max: 60,
          validate: (v: number | null | undefined) =>
            v != null && Number.isInteger(v) && v >= 0 && v <= 60 ? true : 'Целое число 0–60',
        },
        { name: 'experienceOver', type: 'checkbox', label: 'Писать «более N лет»', defaultValue: false },
        { name: 'experienceCheckedAt', type: 'date', label: 'Стаж проверен (дата)' },
      ],
    },
    {
      name: 'education',
      type: 'array',
      label: 'Образование',
      required: true,
      minRows: 1,
      fields: [
        { name: 'institution', type: 'text', label: 'Учебное заведение', required: true },
        { name: 'speciality', type: 'text', label: 'Специальность' },
        {
          name: 'yearTo',
          type: 'number',
          label: 'Год окончания',
          validate: (v: number | null | undefined) =>
            v == null || (v >= 1950 && v <= year()) ? true : `Год 1950–${year()}`,
        },
      ],
    },
    {
      name: 'diplomas',
      type: 'array',
      label: 'Дипломы и сертификаты',
      fields: [
        { name: 'title', type: 'text', label: 'Название', required: true },
        { name: 'file', type: 'upload', relationTo: 'media', label: 'Файл (pdf/jpg)' },
        { name: 'issuedBy', type: 'text', label: 'Кем выдан' },
        { name: 'year', type: 'number', label: 'Год' },
      ],
    },
    {
      name: 'achievements',
      type: 'array',
      label: 'Достижения (только проверяемые)',
      fields: [
        { name: 'text', type: 'text', label: 'Текст', required: true },
        { name: 'year', type: 'number', label: 'Год' },
        { name: 'sourceUrl', type: 'text', label: 'Ссылка на источник' },
        {
          name: 'proofFile',
          type: 'upload',
          relationTo: 'media',
          label: 'Файл-подтверждение',
          validate: (v: unknown, { siblingData }: { siblingData: Record<string, unknown> }) =>
            v || siblingData?.sourceUrl ? true : 'Укажите ссылку на источник или загрузите подтверждающий файл',
        },
      ],
    },
    {
      name: 'bio',
      type: 'richText',
      label: 'Биография',
      required: true,
      validate: (v: unknown) => {
        const len = JSON.stringify(v ?? '').replace(/"[a-zA-Z]+":/g, '').length
        return len >= 300 ? true : 'Биография: не менее 300 символов'
      },
    },
    { name: 'quote', type: 'textarea', label: 'Цитата', maxLength: 250 },
    {
      name: 'socialLinks',
      type: 'array',
      label: 'Соцсети',
      fields: [
        {
          name: 'type',
          type: 'select',
          label: 'Тип',
          required: true,
          options: [
            { label: 'ВКонтакте', value: 'vk' },
            { label: 'Telegram', value: 'telegram' },
            { label: 'Другое', value: 'other' },
          ],
        },
        {
          name: 'url',
          type: 'text',
          label: 'URL',
          required: true,
          validate: (v: string | null | undefined) => (v && /^https?:\/\/\S+$/.test(v) ? true : 'Нужен URL (http/https)'),
        },
      ],
    },
    {
      name: 'isPublished',
      type: 'checkbox',
      label: 'Данные проверены, показывать на сайте',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    seoField,
  ],
}
