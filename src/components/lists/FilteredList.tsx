'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense, useState, type ReactNode } from 'react'
import l from './lists.module.css'

export type ListItem = { id: number; keys: string[]; page: number; node: ReactNode }
type Chip = { key: string; title: string }

type Props = {
  /** query-параметр фильтра: ?predmet=… */
  param: string
  /** страница, на которую ведут чипы (без номера страницы) */
  basePath: string
  allLabel: string
  filterLabel: string
  emptyText: string
  chips: Chip[]
  items: ListItem[]
  /** номер текущей серверной страницы: без фильтра показываем её элементы */
  currentPage: number
  perPage: number
  gridClass: string
  /** серверная пагинация (ссылки /page/N), видна без фильтра */
  pagination: ReactNode
}

function Chips({ chips, active, p }: { chips: Chip[]; active: string | null; p: Props }) {
  if (chips.length < 2) return null
  return (
    <nav className={l.filter} aria-label={p.filterLabel}>
      <Link href={p.basePath} scroll={false} aria-current={active ? undefined : 'true'} className={active ? undefined : l.on}>
        {p.allLabel}
      </Link>
      {chips.map((c) => (
        <Link
          key={c.key}
          href={`${p.basePath}?${p.param}=${c.key}`}
          scroll={false}
          aria-current={active === c.key ? 'true' : undefined}
          className={active === c.key ? l.on : undefined}
        >
          {c.title}
        </Link>
      ))}
    </nav>
  )
}

function Plain({ p }: { p: Props }) {
  return (
    <>
      <Chips chips={p.chips} active={null} p={p} />
      <div className={p.gridClass}>{p.items.filter((i) => i.page === p.currentPage).map((i) => <div key={i.id} className={l.cell}>{i.node}</div>)}</div>
      {p.pagination}
    </>
  )
}

function Inner({ p }: { p: Props }) {
  const active = useSearchParams().get(p.param)
  const valid = p.chips.some((c) => c.key === active) ? active : null
  const [shown, setShown] = useState(p.perPage)
  if (!valid) return <Plain p={p} />
  const rows = p.items.filter((i) => i.keys.includes(valid))
  return (
    <>
      <Chips chips={p.chips} active={valid} p={p} />
      {rows.length === 0 ? (
        <p className={l.empty}>{p.emptyText}</p>
      ) : (
        <div className={p.gridClass}>{rows.slice(0, shown).map((i) => <div key={i.id} className={l.cell}>{i.node}</div>)}</div>
      )}
      {rows.length > shown && (
        <div className={l.more}>
          <button type="button" className={l.moreBtn} onClick={() => setShown((n) => n + p.perPage)}>
            Показать ещё
          </button>
        </div>
      )}
    </>
  )
}

/** Фильтр на клиенте: страницы остаются статическими (SSG); без JS и в первом HTML видна серверная страница пагинации. */
export function FilteredList(p: Props) {
  return (
    <Suspense fallback={<Plain p={p} />}>
      <Inner p={p} />
    </Suspense>
  )
}
