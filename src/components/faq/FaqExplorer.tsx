'use client'

import { useId, useMemo, useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { Todo } from '../Todo'
import f from './faq.module.css'
import h from '../home/home.module.css'
import u from '../ui.module.css'

export type FaqEntry = { id: number; question: string; answer: string[] }
export type FaqGroup = { key: string; title: string; items: FaqEntry[] }

const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е')

/** Поиск по вопросам на клиенте; без JS страница показывает все вопросы. */
export function FaqExplorer({ groups }: { groups: FaqGroup[] }) {
  const [q, setQ] = useState('')
  const id = useId()
  const query = norm(q.trim())
  const shown = useMemo(
    () =>
      groups
        .map((g) => ({ ...g, items: query ? g.items.filter((x) => norm(x.question).includes(query)) : g.items }))
        .filter((g) => g.items.length > 0),
    [groups, query],
  )
  const total = shown.reduce((n, g) => n + g.items.length, 0)
  return (
    <>
      <div className={f.tools}>
        <label className={f.search} htmlFor={id}>
          <Search size={20} strokeWidth={1.75} aria-hidden="true" />
          <span className={u.sr}>Поиск по вопросам</span>
          <input id={id} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Найти вопрос, например «оплата»" autoComplete="off" />
        </label>
        {!query && groups.length > 1 && (
          <nav className={f.jump} aria-label="Рубрики вопросов">
            {groups.map((g) => (
              <a key={g.key} href={`#faq-${g.key}`}>
                {g.title}
              </a>
            ))}
          </nav>
        )}
      </div>
      <p className={f.status} role="status" aria-live="polite">
        {query ? (total ? `Найдено вопросов: ${total}` : 'Ничего не найдено. Попробуйте другое слово или позвоните нам.') : ''}
      </p>
      {shown.map((g) => (
        <section key={g.key} id={`faq-${g.key}`} className={f.group} aria-labelledby={`faq-h-${g.key}`}>
          <h2 id={`faq-h-${g.key}`}>{g.title}</h2>
          <div className={h.faq}>
            {g.items.map((x) => (
              <details key={x.id}>
                <summary>
                  <Todo text={x.question} />
                  <ChevronDown size={24} strokeWidth={1.75} aria-hidden="true" />
                </summary>
                <div className={h.answer}>
                  {x.answer.map((t, i) => (
                    <p key={i}>
                      <Todo text={t} />
                    </p>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </section>
      ))}
    </>
  )
}
