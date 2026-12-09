import type { GlobalConfig } from 'payload'
import { isAdmin } from '../access'
import { revalidateGlobal } from '../hooks/revalidate'

const tpl = (name: string, label: string) => ({ name, type: 'text', label } as const)

export const SeoDefaults: GlobalConfig = {
  slug: 'seo-defaults',
  label: 'SEO по умолчанию',
  admin: { group: 'Настройки' },
  access: { read: () => true, update: isAdmin },
  hooks: { afterChange: [revalidateGlobal('seo-defaults')] },
  fields: [
    { name: 'titleTemplate', type: 'text', label: 'Шаблон title', defaultValue: '%s | [Название школы]' },
    { name: 'defaultDescription', type: 'textarea', label: 'Description по умолчанию', maxLength: 160 },
    { name: 'defaultOgImage', type: 'upload', relationTo: 'media', label: 'OG-изображение по умолчанию' },
    { name: 'siteName', type: 'text', label: 'Название сайта' },
    { name: 'locale', type: 'text', label: 'Локаль', defaultValue: 'ru_RU' },
    {
      name: 'twitterCard',
      type: 'select',
      label: 'Twitter card',
      defaultValue: 'summary_large_image',
      options: ['summary', 'summary_large_image'],
    },
    {
      name: 'templates',
      type: 'group',
      label: 'Шаблоны автогенерации',
      fields: [
        tpl('courseTitle', 'Course: title'),
        tpl('courseDescription', 'Course: description'),
        tpl('subjectTitle', 'Subject: title'),
        tpl('teacherTitle', 'Teacher: title'),
        tpl('teacherDescription', 'Teacher: description'),
      ],
    },
    { name: 'robotsExtra', type: 'textarea', label: 'Доп. правила robots.txt' },
  ],
}
