import type { Field } from 'payload'

/** Общее SEO-поле (ARCHITECTURE.md, раздел 4). */
export const seoField: Field = {
  name: 'seo',
  type: 'group',
  label: 'SEO',
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'SEO title',
      maxLength: 70,
      admin: { description: 'До 60 символов рекомендуется. Пусто — по шаблону типа страницы.' },
      validate: (v: string | null | undefined) =>
        !v || v.length <= 70 ? true : 'Слишком длинный title (рекомендуется до 60 символов)',
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'SEO description',
      admin: { description: '70–160 символов. Пусто — по шаблону типа страницы.' },
      validate: (v: string | null | undefined) =>
        !v || (v.length >= 70 && v.length <= 160) ? true : 'Длина description: 70–160 символов',
    },
    {
      name: 'ogImage',
      type: 'upload',
      relationTo: 'media',
      label: 'OG-изображение',
      admin: { description: 'Минимум 1200×630.' },
    },
    { name: 'noindex', type: 'checkbox', label: 'Не индексировать (noindex)', defaultValue: false },
    {
      name: 'canonical',
      type: 'text',
      label: 'Canonical',
      admin: { description: 'Абсолютный URL на домен сайта или путь, начинающийся с /' },
      validate: (v: string | null | undefined) =>
        !v || /^(https?:\/\/[^\s]+|\/[^\s]*)$/.test(v) ? true : 'Нужен абсолютный URL или путь с /',
    },
  ],
}
