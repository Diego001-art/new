import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { SITE_URL } from '../../lib/constants'
import { SiteChrome } from '../../components/SiteChrome'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Школа [Название школы]',
}

export const viewport: Viewport = { themeColor: '#0F2A5C' }

export default function SiteLayout({ children }: { children: ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>
}
