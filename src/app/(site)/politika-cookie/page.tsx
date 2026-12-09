import type { Metadata } from 'next'
import { operatorOf } from '../../../lib/legal'
import { buildMetadata } from '../../../lib/seo'
import { getSettings } from '../../../lib/site'
import { LegalPage } from '../../../components/legal/LegalPage'
import { CookieText } from '../../../components/legal/PolicyText'
import { CookieSettingsButton } from '../../../components/CookieSettingsButton'

export const revalidate = 86400

const PATH = '/politika-cookie'
const TITLE = 'Политика cookie'

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    seo: null,
    path: PATH,
    title: `${TITLE} — [Школа]`,
    description: 'Какие cookie использует сайт, зачем они нужны и как изменить выбор.',
  })
}

export default async function Page() {
  const op = operatorOf(await getSettings())
  return (
    <LegalPage
      title={TITLE}
      path={PATH}
      op={op}
      crumbs={[
        { name: 'Главная', href: '/' },
        { name: TITLE, href: PATH },
      ]}
    >
      <CookieText op={op} />
      <p>
        <CookieSettingsButton />
      </p>
    </LegalPage>
  )
}
