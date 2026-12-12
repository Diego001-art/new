import Link from 'next/link'
import type { Course } from '../../payload-types'
import { FORMATS, priceUnitLabel } from '../../lib/constants'
import { Todo } from '../Todo'
import { TrialLink } from '../TrialLink'
import p from './pricing.module.css'
import u from '../ui.module.css'

const FORMAT_LABEL = Object.fromEntries(FORMATS.map((f) => [f.value, f.label.toLowerCase()])) as Record<string, string>
const rub = (n: number) => `${n.toLocaleString('ru-RU')} ₽`

export const hasRealPrice = (c: Course) => !!c.price

function duration(c: Course) {
  const d = c.duration
  const parts = [
    d?.lessonMinutes ? `${d.lessonMinutes} мин` : null,
    d?.lessonsPerWeek ? `${d.lessonsPerWeek} раз в неделю` : null,
    d?.courseMonths ? `${d.courseMonths} мес.` : null,
  ].filter(Boolean)
  if (parts.length) return parts.join(', ')
  return c.isPlaceholder ? <Todo text="[длительность]" /> : '—'
}

export type PriceGroup = { slug: string; title: string; courses: { course: Course; key: string; href: string }[] }

/** Одна разметка: таблица на десктопе, карточки на мобильном (CSS, data-label). */
export function PricingTable({ group }: { group: PriceGroup }) {
  return (
    <section className={p.subject} id={`predmet-${group.slug}`} aria-labelledby={`h-${group.slug}`}>
      <h2 id={`h-${group.slug}`}>{group.title}</h2>
      <table className={p.table}>
        <colgroup>
          <col className={p.colName} />
          <col className={p.colFormat} />
          <col className={p.colDuration} />
          <col className={p.colPrice} />
          <col className={p.colAction} />
        </colgroup>
        <thead>
          <tr>
            <th scope="col">Курс</th>
            <th scope="col">Формат</th>
            <th scope="col">Длительность</th>
            <th scope="col">Цена</th>
            <th scope="col">
              <span className={u.sr}>Запись</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {group.courses.map(({ course: c, key, href }) => {
            const formats = (c.formats ?? []).map((f) => FORMAT_LABEL[f]).filter(Boolean)
            const byFormat = hasRealPrice(c) ? (c.pricesByFormat ?? []).filter((x) => x.price) : []
            return (
              <tr key={c.id}>
                <td>
                  <Link className={p.name} href={href}>
                    {c.title}
                  </Link>
                </td>
                <td data-label="Формат">{formats.length ? formats.join(', ') : <span className="todo">[формат]</span>}</td>
                <td data-label="Длительность">{duration(c)}</td>
                <td data-label="Цена" className={p.price}>
                  <span>
                    <strong>{hasRealPrice(c) ? (byFormat.length ? 'от ' : '') + rub(c.price) : <span className="todo">[Цена]</span>}</strong>
                    <small>{priceUnitLabel(c.priceUnit)}</small>
                    {byFormat.map((x) => (
                      <small key={x.format}>
                        {FORMAT_LABEL[x.format]}: {rub(x.price)}
                      </small>
                    ))}
                  </span>
                </td>
                <td>
                  <TrialLink courseKey={key} path="/ceny" className={`${u.btn} ${u.outline}`}>
                    Пробное занятие
                  </TrialLink>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}
