import type { CollectionConfig } from 'payload'
import { isAdminOrEditor, publishedOrStaff } from '../access'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'
import { redirectOnSlugChange } from '../hooks/redirectOnSlugChange'

export const Subjects: CollectionConfig = {
  slug: 'subjects',
  labels: { singular: 'Предмет', plural: 'Предметы' },
  admin: { useAsTitle: 'title', group: 'Контент', defaultColumns: ['title', 'slug', 'order', '_status'] },
  versions: { drafts: true },
  defaultSort: 'order',
  access: { read: publishedOrStaff, create: isAdminOrEditor, update: isAdminOrEditor, delete: isAdminOrEditor },
  hooks: {
    beforeChange: [redirectOnSlugChange('subjects')],
    afterChange: [revalidateAfterChange('subjects')],
    afterDelete: [revalidateAfterDelete('subjects')],
  },
  fields: [
    { name: 'title', type: 'text', label: 'Название', required: true, minLength: 2, maxLength: 80 },
    slugField('title'),
    { name: 'shortDescription', type: 'textarea', label: 'Краткое описание', maxLength: 200 },
    { name: 'intro', type: 'richText', label: 'Вводный текст' },
    {
      name: 'icon',
      type: 'select',
      label: 'Иконка (Lucide)',
      options: ['calculator', 'languages', 'book-open', 'flask-conical', 'atom', 'globe', 'landmark', 'laptop'].map((v) => ({
        label: v,
        value: v,
      })),
    },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Изображение' },
    {
      name: 'order',
      type: 'number',
      label: 'Порядок',
      min: 0,
      defaultValue: 0,
      validate: (v: number | null | undefined) => (v == null || Number.isInteger(v) ? true : 'Целое число ≥ 0'),
    },
    seoField,
  ],
}
