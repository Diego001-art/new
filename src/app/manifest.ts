import type { MetadataRoute } from 'next'
import { schoolName } from '../lib/og'

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const name = await schoolName()
  return {
    name,
    short_name: name.length > 12 ? 'Школа' : name,
    description: 'Подготовка к ЕГЭ и ОГЭ, школьная программа. Краснодар.',
    lang: 'ru',
    start_url: '/',
    display: 'standalone',
    background_color: '#FFFFFF',
    theme_color: '#0F2A5C',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  }
}
