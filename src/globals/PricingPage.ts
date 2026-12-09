import type { Field, GlobalConfig } from 'payload'
import { isAdminOrEditor } from '../access'
import { revalidatePricing } from '../hooks/revalidate'

const items = (name: string, label: string, description: string): Field => ({
    name,
    type: 'array',
    label,
    admin: { description },
    fields: [{ name: 'text', type: 'text', label: 'Пункт', required: true }],
})

export const PricingPage: GlobalConfig = {
  slug: 'pricing-page',
  label: 'Страница «Цены»',
  admin: { group: 'Настройки' },
  access: { read: () => true, update: isAdminOrEditor },
  hooks: { afterChange: [revalidatePricing] },
  fields: [
    items('included', 'Что входит в стоимость', 'Пункты со скобками [] на сайте не выводятся, пока не заменены реальным текстом.'),
    items('howToPay', 'Как оплатить', 'Способы и порядок оплаты. Пункты со скобками [] на сайте не выводятся.'),
    items('discounts', 'Скидки', 'Блок «Скидки» показывается только если есть хотя бы один заполненный пункт.'),
  ],
}
