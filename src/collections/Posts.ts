import type { CollectionConfig, Where } from 'payload'
import { EXPERIMENTAL_TableFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { isAdminOrEditor, publishedOrStaff } from '../access'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'
import { redirectOnSlugChange } from '../hooks/redirectOnSlugChange'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Статья', plural: 'Блог' },
  admin: { useAsTitle: 'title', group: 'Контент', defaultColumns: ['title', 'category', 'publishedAt', '_status'] },
  versions: { drafts: true },
  access: {
    // публично: опубликовано и publishedAt не в будущем (отложенная публикация)
    read: ({ req: { user } }) =>
      user
        ? true
        : ({ and: [{ _status: { equals: 'published' } }, { publishedAt: { less_than_equal: new Date().toISOString() } }] } as Where),
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: {
    beforeChange: [
      redirectOnSlugChange('posts'),
      ({ data }) => {
        // readingTime: ~180 слов/мин по тексту статьи (грубая оценка по JSON Lexical)
        if (data?.content) {
          const text = JSON.stringify(data.content).match(/"text":"([^"]*)"/g)?.join(' ') ?? ''
          data.readingTime = Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 180))
        }
        return data
      },
    ],
    afterChange: [revalidateAfterChange('posts')],
    afterDelete: [revalidateAfterDelete('posts')],
  },
  fields: [
    { name: 'title', type: 'text', label: 'Заголовок (H1)', required: true, minLength: 10, maxLength: 120 },
    slugField('title'),
    { name: 'excerpt', type: 'textarea', label: 'Анонс', required: true, minLength: 50, maxLength: 300 },
    { name: 'author', type: 'relationship', relationTo: 'teachers', required: true, label: 'Автор' },
    {
      name: 'category',
      type: 'select',
      label: 'Рубрика',
      required: true,
      options: [
        { label: 'ЕГЭ', value: 'ege' },
        { label: 'ОГЭ', value: 'oge' },
        { label: 'Школа', value: 'school' },
        { label: 'Родителям', value: 'parents' },
        { label: 'Новости', value: 'news' },
      ],
    },
    { name: 'cover', type: 'upload', relationTo: 'media', required: true, label: 'Обложка' },
    {
      name: 'content',
      type: 'richText',
      required: true,
      label: 'Текст',
      editor: lexicalEditor({
        // заголовки только H2–H3 (H1 — заголовок статьи), таблицы включены
        features: ({ defaultFeatures }) => [
          ...defaultFeatures.filter((f) => f.key !== 'heading'),
          HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
          EXPERIMENTAL_TableFeature(),
        ],
      }),
    },
    { name: 'relatedSubjects', type: 'relationship', relationTo: 'subjects', hasMany: true, label: 'Связанные предметы' },
    { name: 'relatedCourses', type: 'relationship', relationTo: 'courses', hasMany: true, label: 'Связанные курсы' },
    { name: 'publishedAt', type: 'date', required: true, label: 'Дата публикации', admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'readingTime', type: 'number', label: 'Время чтения, мин', admin: { readOnly: true, position: 'sidebar' } },
    seoField,
  ],
}
