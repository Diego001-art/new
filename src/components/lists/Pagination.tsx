import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import l from './lists.module.css'

/** Пагинация обычными ссылками: /base, /base/page/2 … (page 1 = /base). */
export function Pagination({ base, page, pages }: { base: string; page: number; pages: number }) {
  if (pages < 2) return null
  const href = (n: number) => (n === 1 ? base : `${base}/page/${n}`)
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1)
  return (
    <nav className={l.pager} aria-label="Страницы">
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev" aria-label="Предыдущая страница">
          <ChevronLeft size={20} strokeWidth={1.75} aria-hidden="true" />
        </Link>
      ) : null}
      {nums.map((n, i) => (
        <span key={n} className={l.pagerItem}>
          {i > 0 && n - nums[i - 1] > 1 && <span aria-hidden="true">…</span>}
          {n === page ? (
            <span className={l.cur} aria-current="page">
              {n}
            </span>
          ) : (
            <Link href={href(n)}>{n}</Link>
          )}
        </span>
      ))}
      {page < pages ? (
        <Link href={href(page + 1)} rel="next" aria-label="Следующая страница">
          <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" />
        </Link>
      ) : null}
    </nav>
  )
}
