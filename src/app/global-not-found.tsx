import type { Metadata } from 'next'
import { SiteChrome } from '../components/SiteChrome'
import { NotFoundView } from '../components/NotFoundView'

export const metadata: Metadata = { title: { absolute: 'Страница не найдена' }, robots: { index: false, follow: true } }

/** 404 для URL, не совпавших ни с одним маршрутом (в проекте два root-layout: сайт и админка). */
export default function GlobalNotFound() {
  return (
    <SiteChrome>
      <NotFoundView />
    </SiteChrome>
  )
}
