'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense, useState, type ReactNode } from 'react'
import { Clock, MapPin, User, Users } from 'lucide-react'
import type { Slot } from '../../lib/schedule'
import { Todo } from '../Todo'
import { TrialLink } from '../TrialLink'
import s from './schedule.module.css'
import u from '../ui.module.css'

const DAYS = [
  ['mon', 'Понедельник', 'Пн'],
  ['tue', 'Вторник', 'Вт'],
  ['wed', 'Среда', 'Ср'],
  ['thu', 'Четверг', 'Чт'],
  ['fri', 'Пятница', 'Пт'],
  ['sat', 'Суббота', 'Сб'],
  ['sun', 'Воскресенье', 'Вс'],
] as const

type F = { subject: string; level: string; place: string }
type Opt = { value: string; label: string }

const ico = { size: 16, strokeWidth: 1.75, 'aria-hidden': true } as const

function Select({ label, value, onChange, options, all }: { label: string; value: string; onChange: (v: string) => void; options: Opt[]; all: string }) {
  return (
    <label className={s.field}>
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{all}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

function SlotCell({ slot: x }: { slot: Slot }) {
  const time = x.start && x.end ? `${x.start}–${x.end}` : null
  return (
    <article className={s.slot}>
      <h4>
        <Link href={x.coursePath}>{x.courseTitle}</Link>
      </h4>
      <p className={s.time}>
        <Clock {...ico} /> {time ?? <span className="todo">[время]</span>}
      </p>
      {x.group && <p className={s.meta}>{x.group}</p>}
      {x.teacher && (
        <p className={s.meta}>
          <User {...ico} />{' '}
          {x.teacher.href ? (
            <Link href={x.teacher.href}>
              <Todo text={x.teacher.name} />
            </Link>
          ) : (
            <Todo text={x.teacher.name} />
          )}
        </p>
      )}
      <p className={s.meta}>
        <MapPin {...ico} /> {x.place === 'online' ? 'Онлайн' : x.room ? (/\[/.test(x.room) ? <Todo text={x.room} /> : `Кабинет ${x.room}`) : 'Очно'}
      </p>
      {x.seatsFree != null && x.seatsFree > 0 && (
        <p className={s.meta}>
          <Users {...ico} /> Осталось мест: {x.seatsFree}
        </p>
      )}
      <TrialLink courseKey={x.courseKey} path="/raspisanie" className={`${u.btn} ${u.outline} ${u.sm}`}>
        Записаться
      </TrialLink>
    </article>
  )
}

function Board({ slots, phone, qs }: { slots: Slot[]; phone: ReactNode; qs: string | null }) {
  const initial = (): F => {
    const m = qs ? slots.find((x) => x.courseKey === qs) : null
    return { subject: m?.subject ?? '', level: m?.level ?? '', place: '' }
  }
  const [f, setF] = useState<F>(initial)
  const set = (k: keyof F) => (v: string) => setF((p) => ({ ...p, [k]: v }))

  const subjects = uniq(slots.map((x) => ({ value: x.subject, label: x.subjectTitle })))
  const levels = uniq(slots.filter((x) => !f.subject || x.subject === f.subject).map((x) => ({ value: x.level, label: x.levelTitle })))
  const places: Opt[] = [
    { value: 'office', label: 'Очно' },
    { value: 'online', label: 'Онлайн' },
  ].filter((o) => slots.some((x) => x.place === o.value))

  const shown = slots.filter((x) => (!f.subject || x.subject === f.subject) && (!f.level || x.level === f.level) && (!f.place || x.place === f.place))
  const days = DAYS.filter(([d]) => d !== 'sun' || slots.some((x) => x.day === 'sun'))
  const active = f.subject || f.level || f.place

  return (
    <>
      <div className={s.filters} role="group" aria-label="Фильтры расписания">
        <Select label="Предмет" all="Все предметы" value={f.subject} options={subjects} onChange={(v) => setF({ subject: v, level: '', place: f.place })} />
        <Select label="Уровень" all="Все уровни" value={f.level} options={levels} onChange={set('level')} />
        <Select label="Формат" all="Очно и онлайн" value={f.place} options={places} onChange={set('place')} />
        {active && (
          <button type="button" className={s.reset} onClick={() => setF({ subject: '', level: '', place: '' })}>
            Сбросить
          </button>
        )}
      </div>
      {shown.length === 0 ? (
        <div className={s.empty} role="status">
          <p>По выбранным фильтрам занятий нет.</p>
          <p>
            Измените фильтры или {phone}, мы подберём группу.
          </p>
        </div>
      ) : (
        <div className={s.week}>
          {days.map(([d, name, short]) => {
            const list = shown.filter((x) => x.day === d).sort((a, b) => (a.start ?? '').localeCompare(b.start ?? ''))
            return (
              <section key={d} className={`${s.day} ${list.length ? '' : s.dayEmpty}`} aria-label={name}>
                <h3>
                  <span className={s.long}>{name}</span>
                  <span className={s.short}>{short}</span>
                </h3>
                {list.length ? list.map((x) => <SlotCell key={x.id} slot={x} />) : <p className={s.none}>Занятий нет</p>}
              </section>
            )
          })}
        </div>
      )}
    </>
  )
}

const uniq = (a: Opt[]): Opt[] => [...new Map(a.map((o) => [o.value, o])).values()]

/** Фильтры на клиенте: страница остаётся статической (SSG/ISR), без JS видны все слоты. */
function WithParams({ slots, phone }: { slots: Slot[]; phone: ReactNode }) {
  return <Board slots={slots} phone={phone} qs={useSearchParams().get('course')} />
}

export function ScheduleBoard({ slots, phone }: { slots: Slot[]; phone: ReactNode }) {
  return (
    <Suspense fallback={<Board slots={slots} phone={phone} qs={null} />}>
      <WithParams slots={slots} phone={phone} />
    </Suspense>
  )
}
