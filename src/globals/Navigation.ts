import type { Field, GlobalConfig } from 'payload'
import { isAdmin } from '../access'
import { revalidateGlobal } from '../hooks/revalidate'

const linkFields: Field[] = [
  { name: 'label', type: 'text', label: 'Текст', required: true },
  {
    name: 'linkType',
    type: 'radio',
    label: 'Тип ссылки',
    defaultValue: 'internal',
    options: [
      { label: 'Внутренняя', value: 'internal' },
      { label: 'Внешняя', value: 'external' },
    ],
  },
  {
    name: 'page',
    type: 'relationship',
    relationTo: ['subjects', 'courses', 'teachers', 'posts'],
    label: 'Страница',
    admin: { condition: (_, s) => s?.linkType === 'internal' },
  },
  {
    name: 'path',
    type: 'text',
    label: 'Путь (например /ceny)',
    admin: { condition: (_, s) => s?.linkType === 'internal' },
  },
  {
    name: 'url',
    type: 'text',
    label: 'URL',
    admin: { condition: (_, s) => s?.linkType === 'external' },
  },
]

export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: 'Навигация',
  admin: { group: 'Настройки' },
  access: { read: () => true, update: isAdmin },
  hooks: { afterChange: [revalidateGlobal('navigation')] },
  fields: [
    { name: 'header', type: 'array', label: 'Шапка', fields: [...linkFields, { name: 'children', type: 'array', label: 'Подпункты', fields: linkFields }] },
    {
      name: 'footer',
      type: 'array',
      label: 'Подвал (группы)',
      fields: [
        { name: 'groupTitle', type: 'text', label: 'Заголовок группы', required: true },
        { name: 'links', type: 'array', label: 'Ссылки', fields: linkFields },
      ],
    },
    { name: 'ctaLabel', type: 'text', label: 'Текст кнопки', defaultValue: 'Записаться' },
  ],
}
