import type { CollectionConfig } from 'payload'
import sharp from 'sharp'
import { isAdminOrEditor } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Медиафайл', plural: 'Медиа' },
  admin: { useAsTitle: 'alt', group: 'Контент' },
  access: { read: () => true, create: isAdminOrEditor, update: isAdminOrEditor, delete: isAdminOrEditor },
  upload: {
    staticDir: process.env.MEDIA_DIR || 'media',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf'],
    adminThumbnail: 'thumbnail',
    imageSizes: [
      { name: 'thumbnail', width: 400, formatOptions: { format: 'webp', options: { quality: 72 } } },
      { name: 'card', width: 640, formatOptions: { format: 'webp', options: { quality: 72 } } },
      { name: 'hero', width: 1024, formatOptions: { format: 'webp', options: { quality: 72 } } },
      { name: 'og', width: 1200, height: 630, position: 'centre', formatOptions: { format: 'webp', options: { quality: 72 } } },
    ],
    formatOptions: { format: 'webp', options: { quality: 72 } },
    resizeOptions: { width: 2400, withoutEnlargement: true },
  },
  hooks: {
    // крошечная превью-картинка для placeholder="blur" (≈ 20x14, base64)
    beforeChange: [
      async ({ data, req }) => {
        const buf = req.file?.data
        if (buf && req.file?.mimetype?.startsWith('image/') && req.file.mimetype !== 'image/svg+xml') {
          try {
            const tiny = await sharp(buf).resize({ width: 20 }).blur(1).webp({ quality: 40 }).toBuffer()
            data.blurDataURL = `data:image/webp;base64,${tiny.toString('base64')}`
          } catch {
            /* не критично: без blur */
          }
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Alt-текст',
      required: true,
      minLength: 3,
      maxLength: 150,
    },
    { name: 'blurDataURL', type: 'text', label: 'Blur-превью (base64)', admin: { readOnly: true, description: 'Генерируется автоматически' } },
    { name: 'caption', type: 'text', label: 'Подпись' },
    {
      name: 'kind',
      type: 'select',
      label: 'Тип',
      options: [
        { label: 'Фото', value: 'photo' },
        { label: 'Диплом', value: 'diploma' },
        { label: 'Документ', value: 'document' },
        { label: 'Обложка', value: 'cover' },
      ],
    },
  ],
}
