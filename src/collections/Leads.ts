import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor } from '../access'
import { PHONE_RE } from '../lib/constants'

const short = (name: string, label: string, max = 200) =>
  ({ name, type: 'text', label, maxLength: max }) as const

const DELIVERY = [
  { label: 'Ожидает', value: 'pending' },
  { label: 'Отправлено', value: 'ok' },
  { label: 'Ошибка', value: 'failed' },
  { label: 'Пропущено (нет настроек)', value: 'skipped' },
]

export const Leads: CollectionConfig = {
  slug: 'leads',
  labels: { singular: 'Заявка', plural: 'Заявки' },
  admin: { useAsTitle: 'name', group: 'Заявки', defaultColumns: ['name', 'phone', 'status', 'createdAt'] },
  // Создание — только серверным кодом (Local API, overrideAccess); публичного REST нет.
  // Читают только админы (по заданию); редактор — без доступа к персональным данным.
  access: {
    create: () => false,
    read: isAdmin,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data?.phone) {
          let d = String(data.phone).replace(/\D/g, '')
          if (d.length === 11 && (d[0] === '8' || d[0] === '7')) d = d.slice(1)
          if (d.length === 10) data.phone = `+7${d}`
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', label: 'Имя', required: true, minLength: 2, maxLength: 80 },
    {
      name: 'phone',
      type: 'text',
      label: 'Телефон',
      required: true,
      validate: (v: string | null | undefined) => (v && PHONE_RE.test(v) ? true : 'Формат +7XXXXXXXXXX'),
    },
    {
      name: 'messenger',
      type: 'select',
      label: 'Предпочтительный канал',
      options: [
        { label: 'Телефон', value: 'phone' },
        { label: 'WhatsApp', value: 'whatsapp' },
        { label: 'Telegram', value: 'telegram' },
      ],
    },
    { name: 'course', type: 'relationship', relationTo: 'courses', label: 'Курс' },
    short('subjectFree', 'Предмет (свободный ввод)', 100),
    { name: 'comment', type: 'textarea', label: 'Комментарий', maxLength: 1000 },
    {
      name: 'sourcePage',
      type: 'text',
      label: 'Страница заявки',
      required: true,
      validate: (v: string | null | undefined) => (v && /^\/[a-z0-9/_-]*$/.test(v) ? true : 'Путь вида /predmety/matematika'),
    },
    {
      name: 'consent',
      type: 'group',
      label: 'Согласие на обработку ПДн',
      fields: [
        {
          name: 'accepted',
          type: 'checkbox',
          label: 'Согласие получено',
          required: true,
          validate: (v: unknown) => (v === true ? true : 'Согласие обязательно'),
        },
        { name: 'acceptedAt', type: 'date', label: 'Время согласия', required: true },
        { name: 'consentVersion', type: 'text', label: 'Версия документа', required: true },
        { name: 'ip', type: 'text', label: 'IP (хэш/маска)' },
        { name: 'userAgent', type: 'text', label: 'User-Agent' },
      ],
    },
    {
      name: 'utm',
      type: 'group',
      label: 'UTM',
      fields: [
        short('source', 'utm_source'),
        short('medium', 'utm_medium'),
        short('campaign', 'utm_campaign'),
        short('term', 'utm_term'),
        short('content', 'utm_content'),
        short('yclid', 'yclid'),
        short('referrer', 'referrer'),
      ],
    },
    {
      name: 'status',
      type: 'select',
      label: 'Статус',
      required: true,
      defaultValue: 'new',
      options: [
        { label: 'Новая', value: 'new' },
        { label: 'В работе', value: 'in-work' },
        { label: 'Записан', value: 'enrolled' },
        { label: 'Отказ', value: 'rejected' },
        { label: 'Спам', value: 'spam' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'notifications',
      type: 'group',
      label: 'Уведомления',
      fields: [
        { name: 'telegramSent', type: 'checkbox', label: 'Telegram отправлен' },
        { name: 'emailSent', type: 'checkbox', label: 'Email отправлен' },
        { name: 'deliveryTelegram', type: 'select', label: 'Доставка в Telegram', defaultValue: 'pending', options: DELIVERY },
        { name: 'deliveryTelegramError', type: 'text', label: 'Ошибка Telegram' },
        { name: 'deliveryEmail', type: 'select', label: 'Доставка по email', defaultValue: 'pending', options: DELIVERY },
        { name: 'deliveryEmailError', type: 'text', label: 'Ошибка email' },
        { name: 'lastError', type: 'text', label: 'Последняя ошибка' },
      ],
    },
    { name: 'managerNote', type: 'textarea', label: 'Заметка менеджера' },
    { name: 'deleteAfter', type: 'date', label: 'Удалить после (срок хранения ПДн)' },
  ],
}
