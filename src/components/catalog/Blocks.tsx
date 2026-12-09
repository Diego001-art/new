import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowRight, Check, ListChecks } from 'lucide-react'
import { lexicalToText } from '../../lib/lexical'
import { Todo } from '../Todo'
import c from './catalog.module.css'
import u from '../ui.module.css'

const ico = { strokeWidth: 1.75, 'aria-hidden': true } as const

type Row = { text?: string | null; id?: string | null }

export function Section({ id, eyebrow, title, alt, children }: { id?: string; eyebrow?: string; title: string; alt?: boolean; children: ReactNode }) {
  const hid = id ? `${id}-h` : undefined
  return (
    <section className={`${u.section} ${alt ? u.sectionAlt : ''}`} id={id} aria-labelledby={hid}>
      <div className={u.container}>
        <div className={u.sectionHead}>
          {eyebrow && <p className={u.eyebrow}>{eyebrow}</p>}
          <h2 id={hid}>{title}</h2>
        </div>
        {children}
      </div>
    </section>
  )
}

/** Вводный текст из richText: абзацы по одному, заглушки в [] подсвечены. */
export function Intro({ data }: { data: unknown }) {
  const text = lexicalToText(data)
  if (!text) return null
  return (
    <div className={c.intro}>
      <p>
        <Todo text={text} />
      </p>
    </div>
  )
}

export function CheckList({ rows }: { rows?: Row[] | null }) {
  if (!rows?.length) return null
  return (
    <ul className={c.check}>
      {rows.map((r, i) => (
        <li key={r.id ?? i}>
          <Check size={22} {...ico} />
          <span>
            <Todo text={r.text} />
          </span>
        </li>
      ))}
    </ul>
  )
}

export function StepList({ rows }: { rows?: Row[] | null }) {
  if (!rows?.length) return null
  return (
    <ol className={c.steps}>
      {rows.map((r, i) => (
        <li key={r.id ?? i}>
          <span>
            <Todo text={r.text} />
          </span>
        </li>
      ))}
    </ol>
  )
}

export function FactList({ rows }: { rows?: Row[] | null }) {
  if (!rows?.length) return null
  return (
    <ul className={c.facts}>
      {rows.map((r, i) => (
        <li key={r.id ?? i}>
          <ListChecks size={22} {...ico} />
          <span>
            <Todo text={r.text} />
          </span>
        </li>
      ))}
    </ul>
  )
}

export function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link className={`${u.btn} ${u.outline}`} href={href}>
      {children} <ArrowRight size={20} {...ico} />
    </Link>
  )
}
