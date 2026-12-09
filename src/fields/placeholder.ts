import type { Field } from 'payload'

export const isPlaceholderField: Field = {
  name: 'isPlaceholder',
  type: 'checkbox',
  label: 'Заглушка (данные не подтверждены)',
  defaultValue: false,
  admin: { position: 'sidebar', description: 'Если включено, на сайте выводятся плейсхолдеры в []' },
}
