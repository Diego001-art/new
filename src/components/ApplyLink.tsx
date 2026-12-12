'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

/** Страницы, на которых есть блок записи #apply (главная, хабы, курсы, учителя, цены, расписание, FAQ, контакты, статьи). */
const WITH_APPLY = /^\/($|kontakty$|ceny$|raspisanie$|faq$|predmety\/[^/]+(\/[^/]+)?$|uchitelya\/[^/]+$|blog\/[^/]+$)/

/** Ссылка «Записаться»: якорь на блок записи текущей страницы, а на страницах без блока ведёт на главную. */
export function ApplyLink({ className, children, onClick }: { className?: string; children: ReactNode; onClick?: () => void }) {
  const path = (usePathname() ?? '/').replace(/\/+$/, '')
  const here = WITH_APPLY.test(path === '' ? '/' : path) && !/^\/blog\/page\//.test(path)
  return (
    <Link className={className} href={here ? '#apply' : '/#apply'} onClick={onClick}>
      {children}
    </Link>
  )
}
