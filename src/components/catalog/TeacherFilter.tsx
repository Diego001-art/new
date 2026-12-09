'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense, type ReactNode } from 'react'
import t from './teachers.module.css'

export type FilterItem = { id: number; subjects: string[]; node: ReactNode }
type Chip = { slug: string; title: string }

function Inner({ chips, items, cls }: { chips: Chip[]; items: FilterItem[]; cls: string }) {
  const active = useSearchParams().get('predmet')
  const valid = chips.some((c) => c.slug === active) ? active : null
  const shown = valid ? items.filter((i) => i.subjects.includes(valid)) : items
  return (
    <>
      <FilterChips chips={chips} active={valid} />
      <div className={cls}>{shown.map((i) => <div key={i.id} className={t.cell}>{i.node}</div>)}</div>
    </>
  )
}

function FilterChips({ chips, active }: { chips: Chip[]; active: string | null }) {
  if (chips.length < 2) return null
  return (
    <nav className={t.filter} aria-label="Фильтр по предмету">
      <Link href="/uchitelya" scroll={false} aria-current={active ? undefined : 'true'} className={active ? undefined : t.on}>
        Все предметы
      </Link>
      {chips.map((c) => (
        <Link
          key={c.slug}
          href={`/uchitelya?predmet=${c.slug}`}
          scroll={false}
          aria-current={active === c.slug ? 'true' : undefined}
          className={active === c.slug ? t.on : undefined}
        >
          {c.title}
        </Link>
      ))}
    </nav>
  )
}

/** Фильтр на клиенте: базовая страница остаётся статической (SSG), без JS видны все учителя. */
export function TeacherFilter({ chips, items, cls }: { chips: Chip[]; items: FilterItem[]; cls: string }) {
  return (
    <Suspense
      fallback={
        <>
          <FilterChips chips={chips} active={null} />
          <div className={cls}>{items.map((i) => <div key={i.id} className={t.cell}>{i.node}</div>)}</div>
        </>
      }
    >
      <Inner chips={chips} items={items} cls={cls} />
    </Suspense>
  )
}
