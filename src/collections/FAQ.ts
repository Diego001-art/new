import type { CollectionConfig, Validate } from 'payload'
import { isAdminOrEditor } from '../access'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

const requiredWhen =
  (scope: string, msg: string): Validate =>
  (v, { siblingData }) =>
    (siblingData as { scope?: string }).scope === scope && (!Array.isArray(v) || v.length === 0) ? msg : true

export const FAQ: CollectionConfig = {
  slug: 'faq',
  labels: { singular: 'Вопрос FAQ', plural: 'FAQ' },
  admin: { useAsTitle: 'question', group: 'Контент', defaultColumns: ['question', 'category', 'scope', 'order'] },
  defaultSort: 'order',
  access: { read: () => true, create: isAdminOrEditor, update: isAdminOrEditor, delete: isAdminOrEditor },
  hooks: {
    afterChange: [revalidateAfterChange('faq')],
    afterDelete: [revalidateAfterDelete('faq')],
  },
  fields: [
    { name: 'question', type: 'text', label: 'Вопрос', required: true, minLength: 5, maxLength: 250 },
    { name: 'answer', type: 'richText', label: 'Ответ', required: true },
    {
      name: 'scope',
      type: 'select',
      label: 'Область',
      required: true,
      defaultValue: 'global',
      options: [
        { label: 'Общий', value: 'global' },
        { label: 'Предмет', value: 'subject' },
        { label: 'Курс', value: 'course' },
      ],
    },
    {
      name: 'subjects',
      type: 'relationship',
      relationTo: 'subjects',
      hasMany: true,
      label: 'Предметы',
      validate: requiredWhen('subject', 'Укажите предметы при области «Предмет»'),
    },
    {
      name: 'courses',
      type: 'relationship',
      relationTo: 'courses',
      hasMany: true,
      label: 'Курсы',
      validate: requiredWhen('course', 'Укажите курсы при области «Курс»'),
    },
    {
      name: 'category',
      type: 'select',
      label: 'Рубрика на /faq',
      defaultValue: 'other',
      options: [
        { label: 'Запись и пробное занятие', value: 'booking' },
        { label: 'Оплата и документы', value: 'payment' },
        { label: 'Занятия', value: 'lessons' },
        { label: 'Онлайн-формат', value: 'online' },
        { label: 'Другое', value: 'other' },
      ],
    },
    { name: 'published', type: 'checkbox', label: 'Показывать вопрос на сайте', defaultValue: true },
    { name: 'showOnFaqPage', type: 'checkbox', label: 'Показывать на /faq', defaultValue: true },
    { name: 'order', type: 'number', label: 'Порядок', defaultValue: 0 },
  ],
}
