import type { Metadata } from 'next'
import { operatorOf } from '../../../lib/legal'
import { buildMetadata } from '../../../lib/seo'
import { getSettings, leadFormOn } from '../../../lib/site'
import { LegalPage } from '../../../components/legal/LegalPage'
import { PolicyText } from '../../../components/legal/PolicyText'

export const revalidate = 86400

const PATH = '/politika-konfidencialnosti'
const TITLE = 'Политика конфиденциальности и обработки персональных данных'

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    seo: null,
    path: PATH,
    title: `${TITLE} — {Школа}`,
    description: 'Как мы обрабатываем персональные данные посетителей сайта: состав данных, цели, сроки, передача третьим лицам, права.',
  })
}

export default async function Page() {
  const settings = await getSettings()
  const op = operatorOf(settings)
  return (
    <LegalPage
      title={TITLE}
      path={PATH}
      op={op}
      crumbs={[
        { name: 'Главная', href: '/' },
        { name: 'Политика конфиденциальности', href: PATH },
      ]}
    >
      <PolicyText op={op} form={leadFormOn(settings)} />
    </LegalPage>
  )
}
