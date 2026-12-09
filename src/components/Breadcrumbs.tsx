import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { breadcrumbJsonLd, type Crumb } from '../lib/seo'
import s from './breadcrumbs.module.css'

/** Видимые хлебные крошки + JSON-LD BreadcrumbList. Последний элемент — текущая страница без ссылки. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <>
      <nav aria-label="Хлебные крошки" className={s.nav}>
        <ol className={s.list}>
          {items.map((c, i) => {
            const last = i === items.length - 1
            return (
              <li key={c.href} {...(last ? { 'aria-current': 'page' as const } : {})}>
                {last ? c.name : <Link href={c.href}>{c.name}</Link>}
                {!last && <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />}
              </li>
            )
          })}
        </ol>
      </nav>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(items)).replace(/</g, '\\u003c') }} />
    </>
  )
}
