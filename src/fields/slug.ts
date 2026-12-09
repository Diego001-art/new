import type { Field } from 'payload'
import { SLUG_RE } from '../lib/constants'

const MAP: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'j', к: 'k',
  л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c',
  ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
}

export const slugify = (s: string): string =>
  s
    .toLowerCase()
    .split('')
    .map((c) => MAP[c] ?? c)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

/** Поле slug: латиница, транслит из sourceField, формат ^[a-z0-9]+(-[a-z0-9]+)*$ */
export const slugField = (sourceField: string, opts: { unique?: boolean } = {}): Field => ({
  name: 'slug',
  type: 'text',
  label: 'Slug (URL)',
  required: true,
  unique: opts.unique ?? true,
  index: true,
  admin: {
    position: 'sidebar',
    description: 'Латиница, нижний регистр. После публикации не менять без редиректа.',
  },
  hooks: {
    beforeValidate: [
      ({ value, siblingData }) => {
        if (typeof value === 'string' && value) return value.trim()
        const src = siblingData?.[sourceField]
        return typeof src === 'string' ? slugify(src) : value
      },
    ],
  },
  validate: (value: string | null | undefined) =>
    typeof value === 'string' && SLUG_RE.test(value)
      ? true
      : 'Slug: только латиница, цифры и дефисы (например, matematika-5-9)',
})
