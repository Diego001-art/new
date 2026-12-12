import type { ReactNode } from 'react'
import { Lora, Manrope } from 'next/font/google'
import '../styles/tokens.css'
import '../styles/globals.css'
import { getSettings } from '../lib/site'
import { Header } from './Header'
import { Footer } from './Footer'
import { StickyBar } from './StickyBar'
import { ContactWidget } from './ContactWidget'
import { PopoverScript } from './PopoverScript'
import { CookieBanner } from './CookieBanner'
import { YandexMetrika } from './YandexMetrika'

const lora = Lora({ subsets: ['latin', 'cyrillic'], weight: ['600', '700'], display: 'swap', variable: '--font-lora' })
const manrope = Manrope({ subsets: ['latin', 'cyrillic'], weight: ['400', '500', '600', '700'], display: 'swap', variable: '--font-manrope' })

/** Оболочка сайта (html, шапка, подвал, баннер): общая для layout и для глобальной 404. */
export async function SiteChrome({ children }: { children: ReactNode }) {
  const settings = await getSettings()
  return (
    <html lang="ru" className={`${lora.variable} ${manrope.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          Перейти к содержимому
        </a>
        <Header settings={settings} />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer settings={settings} />
        <StickyBar settings={settings} />
        <ContactWidget settings={settings} />
        <CookieBanner />
        <PopoverScript />
        <YandexMetrika id={process.env.NEXT_PUBLIC_YM_ID || settings.ymCounterId} />
      </body>
    </html>
  )
}
