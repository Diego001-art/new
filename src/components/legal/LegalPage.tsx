import type { ReactNode } from 'react'
import { Breadcrumbs } from '../Breadcrumbs'
import { JsonLd } from '../JsonLd'
import { SITE_URL } from '../../lib/constants'
import { isDev } from '../../lib/site'
import type { Operator } from '../../lib/legal'
import type { Crumb } from '../../lib/seo'
import l from './legal.module.css'
import u from '../ui.module.css'

type Props = { title: string; path: string; crumbs: Crumb[]; op: Operator; showVersion?: boolean; children: ReactNode }

/** Каркас юридической страницы: H1, версия документа, плашка «Шаблон» (только dev), JSON-LD WebPage. */
export function LegalPage({ title, path, crumbs, op, showVersion = true, children }: Props) {
  return (
    <div className={`${u.section} ${l.page}`}>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'WebPage', name: title, url: `${SITE_URL}${path}`, inLanguage: 'ru' }} />
      <div className={u.container}>
        {isDev && (
          <p className={l.draft} role="note">
            Шаблон. Требует проверки юристом
          </p>
        )}
        <Breadcrumbs items={crumbs} />
        <h1>{title}</h1>
        {showVersion && (
          <p className={l.meta}>
            Редакция {op.version} от {op.date}
          </p>
        )}
        <div className={l.prose}>{children}</div>
      </div>
    </div>
  )
}
