import type { GlobalConfig } from 'payload'
import { isAdmin } from '../access'
import { DAYS, phoneE164, TIME_RE } from '../lib/constants'
import { revalidateGlobal } from '../hooks/revalidate'

const time = (name: string, label: string) =>
  ({
    name,
    type: 'text',
    label,
    required: true,
    validate: (v: string | null | undefined) => (v && TIME_RE.test(v) ? true : 'Формат HH:mm'),
  }) as const

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Настройки сайта',
  admin: { group: 'Настройки' },
  access: { read: () => true, update: isAdmin },
  hooks: { afterChange: [revalidateGlobal('site-settings')] },
  fields: [
    { name: 'name', type: 'text', label: 'Название школы', required: true },
    { name: 'heroImage', type: 'upload', relationTo: 'media', label: 'Фото в первом экране главной (необязательно)' },
    { name: 'aboutImage', type: 'upload', relationTo: 'media', label: 'Фото в блоке «О школе» (необязательно)' },
    { name: 'legalName', type: 'text', label: 'Юридическое лицо (оператор ПДн)', required: true },
    {
      name: 'legal',
      type: 'group',
      label: 'Реквизиты',
      fields: [
        { name: 'inn', type: 'text', label: 'ИНН' },
        { name: 'ogrn', type: 'text', label: 'ОГРН' },
        { name: 'legalAddress', type: 'text', label: 'Юридический адрес оператора' },
      ],
    },
    {
      name: 'foundedYear',
      type: 'number',
      label: 'Год основания (обязательно перед запуском)',
      validate: (v: number | null | undefined, { req }: { req: { context?: Record<string, unknown> } }) =>
        req?.context?.seed || (v != null && v >= 1990 && v <= new Date().getFullYear()) ? true : 'Год 1990–текущий',
    },
    {
      name: 'foundedMonth',
      type: 'number',
      label: 'Месяц основания (1–12, необязательно)',
      min: 1,
      max: 12,
    },
    {
      name: 'address',
      type: 'group',
      label: 'Адрес (NAP)',
      fields: [
        { name: 'street', type: 'text', label: 'Улица', required: true },
        { name: 'house', type: 'text', label: 'Дом (корпус, офис)' },
        { name: 'city', type: 'text', label: 'Город', required: true, defaultValue: 'Краснодар' },
        { name: 'district', type: 'text', label: 'Район' },
        { name: 'postalCode', type: 'text', label: 'Индекс' },
      ],
    },
    {
      name: 'phone',
      type: 'text',
      label: 'Телефон (8 (XXX) XXX-XX-XX)',
      required: true,
      validate: (v: string | null | undefined, { req }: { req: { context?: Record<string, unknown> } }) =>
        req?.context?.seed || phoneE164(v) ? true : 'Формат 8 (XXX) XXX-XX-XX или +7XXXXXXXXXX',
    },
    {
      name: 'leadFormEnabled',
      type: 'checkbox',
      label: 'Показывать форму заявки (включится, когда сайт переедет на хостинг)',
      defaultValue: false,
    },
    { name: 'whatsapp', type: 'text', label: 'WhatsApp (номер или wa.me)' },
    { name: 'telegram', type: 'text', label: 'Telegram (username или URL)' },
    { name: 'maxUrl', type: 'text', label: 'MAX (ссылка на профиль https://max.ru/u/…)' },
    {
      name: 'email',
      type: 'text',
      label: 'Email',
      required: true,
      validate: (v: string | null | undefined, { req }: { req: { context?: Record<string, unknown> } }) =>
        req?.context?.seed || (v && /^\S+@\S+\.\S+$/.test(v)) ? true : 'Нужен корректный email',
    },
    {
      name: 'geo',
      type: 'group',
      label: 'Координаты',
      fields: [
        { name: 'lat', type: 'number', label: 'Широта', min: -90, max: 90 },
        { name: 'lng', type: 'number', label: 'Долгота', min: -180, max: 180 },
      ],
    },
    {
      name: 'workHours',
      type: 'array',
      label: 'Часы работы',
      fields: [
        {
          name: 'days',
          type: 'select',
          hasMany: true,
          label: 'Дни',
          options: [...DAYS],
          admin: { description: 'Оставьте пустым, пока дни не уточнены: на сайте будет «с 10:00 до 21:00» без дней, разметка расписания не выводится.' },
        },
        time('open', 'Открытие'),
        time('close', 'Закрытие'),
      ],
    },
    {
      name: 'socials',
      type: 'array',
      label: 'Соцсети',
      fields: [
        { name: 'type', type: 'text', label: 'Тип', required: true },
        { name: 'url', type: 'text', label: 'URL', required: true },
      ],
    },
    {
      name: 'howToGet',
      type: 'textarea',
      label: 'Как добраться (текст для /kontakty)',
      admin: { description: 'Ориентиры, остановки, парковка. Районы пишем текстом вручную, не списком-шаблоном.' },
    },
    { name: 'nearbyDistricts', type: 'text', label: 'Ближайшие районы и ориентиры (одной строкой)' },
    { name: 'yandexMapUrl', type: 'text', label: 'Ссылка на карту' },
    {
      name: 'yandexMapWidgetUrl',
      type: 'text',
      label: 'Яндекс Карты: URL виджета конструктора (iframe src)',
      admin: { description: 'https://yandex.ru/map-widget/v1/?um=constructor%3A…' },
      validate: (v: string | null | undefined) =>
        !v || /^https:\/\/(yandex\.(ru|com)|api-maps\.yandex\.ru)\/\S+$/.test(v) ? true : 'Нужен https-URL виджета Яндекса',
    },
    {
      name: 'yandexMapsUrl',
      type: 'text',
      label: 'Яндекс Карты: страница организации (отзывы)',
      validate: (v: string | null | undefined) => (!v || /^https?:\/\/\S+$/.test(v) ? true : 'Нужен URL'),
    },
    {
      name: 'twoGisUrl',
      type: 'text',
      label: '2ГИС: страница организации (отзывы)',
      validate: (v: string | null | undefined) => (!v || /^https?:\/\/\S+$/.test(v) ? true : 'Нужен URL'),
    },
    {
      name: 'stats',
      type: 'array',
      label: 'Цифры школы',
      required: true,
      validate: (v: unknown, { req }: { req: { context?: Record<string, unknown> } }) =>
        req?.context?.seed || (Array.isArray(v) && v.length > 0) ? true : 'Добавьте хотя бы одну цифру',
      admin: { description: 'На сайт выводятся только записи без заглушки и с заполненными источником и датой проверки.' },
      fields: [
        { name: 'label', type: 'text', label: 'Подпись', required: true },
        { name: 'value', type: 'text', label: 'Значение', required: true },
        { name: 'source', type: 'text', label: 'Источник цифры', required: true },
        { name: 'checkedAt', type: 'date', label: 'Дата проверки', required: true },
        { name: 'isPlaceholder', type: 'checkbox', label: 'Заглушка', defaultValue: true },
      ],
    },
    {
      name: 'educationLicense',
      type: 'group',
      label: 'Лицензия на образовательную деятельность',
      admin: { description: 'Необязательно. Пока номер не указан, блок про налоговый вычет на странице «Цены» не выводится.' },
      fields: [
        { name: 'number', type: 'text', label: 'Номер лицензии' },
        { name: 'date', type: 'date', label: 'Дата выдачи', admin: { date: { pickerAppearance: 'dayOnly' } } },
        {
          name: 'registryUrl',
          type: 'text',
          label: 'Ссылка на запись в реестре лицензий',
          validate: (v: string | null | undefined) => (!v || /^https?:\/\/\S+$/.test(v) ? true : 'Нужен URL'),
        },
      ],
    },
    { name: 'ymCounterId', type: 'text', label: 'ID счётчика Яндекс.Метрики (если не задан NEXT_PUBLIC_YM_ID)' },
    {
      name: 'consentDocVersion',
      type: 'text',
      label: 'Версия документов (политика, согласие)',
      defaultValue: '1.0',
      required: true,
      admin: { description: 'Сохраняется в каждой заявке как версия согласия. Меняйте при изменении текста.' },
    },
    { name: 'consentDocDate', type: 'date', label: 'Дата редакции документов', admin: { date: { pickerAppearance: 'dayOnly' } } },
    {
      name: 'leadsRetentionDays',
      type: 'number',
      label: 'Срок хранения заявок, дней',
      defaultValue: 365,
      min: 30,
      required: true,
      admin: { description: 'После этого срока заявки удаляются командой npm run leads:cleanup.' },
    },
  ],
}
