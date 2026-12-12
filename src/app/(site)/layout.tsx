import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { NOINDEX_SITE, SITE_URL } from '../../lib/constants'
import { SiteChrome } from '../../components/SiteChrome'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'КайрУМ: школа подготовки к ЕГЭ и ОГЭ в Краснодаре',
  // стейджинг (localhost или NOINDEX=1): закрыто от индексации на всех страницах
  ...(NOINDEX_SITE && { robots: { index: false, follow: false } }),
  // подтверждение прав в Яндекс.Вебмастере и Google Search Console (мета-теги из env)
  verification: {
    ...(process.env.NEXT_PUBLIC_YANDEX_VERIFICATION && { yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION }),
    ...(process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION && { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION }),
  },
}

export const viewport: Viewport = { themeColor: '#0F2A5C' }

export default function SiteLayout({ children }: { children: ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>
}
