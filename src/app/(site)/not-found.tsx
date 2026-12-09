import type { Metadata } from 'next'
import { NotFoundView } from '../../components/NotFoundView'

export const metadata: Metadata = { title: { absolute: 'Страница не найдена' }, robots: { index: false, follow: true } }

export default function NotFound() {
  return <NotFoundView />
}
