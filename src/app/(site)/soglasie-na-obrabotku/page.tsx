import type { Metadata } from 'next'
import { operatorOf } from '../../../lib/legal'
import { buildMetadata } from '../../../lib/seo'
import { getSettings, leadFormOn } from '../../../lib/site'
import { LegalPage } from '../../../components/legal/LegalPage'
import { ConsentText } from '../../../components/legal/PolicyText'

export const revalidate = 86400

const PATH = '/soglasie-na-obrabotku'
const TITLE = 'Согласие на обработку персональных данных'

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    seo: null,
    path: PATH,
    title: `${TITLE} — {Школа}`,
    description: 'Текст согласия на обработку персональных данных при отправке заявки на сайте.',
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
        { name: 'Согласие на обработку', href: PATH },
      ]}
    >
      <ConsentText op={op} form={leadFormOn(settings)} />
    </LegalPage>
  )
}
