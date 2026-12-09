import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { Lora, Manrope } from 'next/font/google'
import '../../styles/tokens.css'
import '../../styles/globals.css'
import { SITE_URL } from '../../lib/constants'
import { getSettings } from '../../lib/site'
import { Header } from '../../components/Header'
import { Footer } from '../../components/Footer'
import { StickyBar } from '../../components/StickyBar'
import { CookieBanner } from '../../components/CookieBanner'

const lora = Lora({ subsets: ['latin', 'cyrillic'], weight: ['600', '700'], display: 'swap', variable: '--font-lora' })
const manrope = Manrope({ subsets: ['latin', 'cyrillic'], weight: ['400', '500', '600', '700'], display: 'swap', variable: '--font-manrope' })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Школа [Название школы]',
}

export const viewport: Viewport = { themeColor: '#0F2A5C' }

export default async function SiteLayout({ children }: { children: ReactNode }) {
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
        <CookieBanner />
      </body>
    </html>
  )
}
