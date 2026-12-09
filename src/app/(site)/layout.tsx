import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '../../styles/tokens.css'

export const metadata: Metadata = { title: 'Школа [Название школы]' }

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  )
}
