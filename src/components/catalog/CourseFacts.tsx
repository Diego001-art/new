import Link from 'next/link'
import type { ReactNode } from 'react'
import type { Course, SiteSetting } from '../../payload-types'
import { priceUnitLabel } from '../../lib/constants'
import { levelShort } from '../../lib/catalog'
import { whatsappHref } from '../../lib/site'
import { Todo } from '../Todo'
import { TrialLink } from '../TrialLink'
import c from './catalog.module.css'
import u from '../ui.module.css'

const FORMAT_LABEL: Record<string, string> = { group: 'очно, в группе', individual: 'очно', online: 'онлайн' }

const nbsp = (n: number) => n.toLocaleString('ru-RU')

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className={c.factRow}>
    <dt>{label}</dt>
    <dd>{children}</dd>
  </div>
)

/** Карточка «Коротко о курсе»: данные курса без дублирования в тексте страницы. */
export function CourseFacts({
  course,
  settings,
  courseKey,
  path,
  nextStart,
}: {
  course: Course
  settings: SiteSetting
  courseKey: string
  path: string
  nextStart: string | null
}) {
  const wa = whatsappHref(settings.whatsapp)
  const priceKnown = !!course.price
  const d = course.duration
  const formats = [...new Set((course.formats ?? []).map((f) => FORMAT_LABEL[f]).filter(Boolean))]
  const lessons = d?.lessonMinutes ? `${d.lessonMinutes} мин` : null
  const perWeek = d?.lessonsPerWeek ? `${d.lessonsPerWeek} раз в неделю` : null
  return (
    <aside className={c.facts2} aria-labelledby="facts-h">
      <h2 id="facts-h">Коротко о курсе</h2>
      <dl>
        <Row label="Уровень">{levelShort(course)}</Row>
        <Row label="Формат">{formats.length ? formats.join(' или ') : 'очно, в группе'}</Row>
        <Row label="Группа">
          до {course.groupSizeMax ?? <span className="todo">[N]</span>} человек
        </Row>
        <Row label="Занятия">
          {lessons ? [lessons, perWeek].filter(Boolean).join(', ') : <Todo text="[длительность], [частота]" />}
        </Row>
        <Row label="Цена">
          <strong>
            {priceKnown ? <>{course.pricesByFormat?.some((x) => x.price) ? 'от ' : ''}{nbsp(course.price)} ₽</> : <><span className="todo">[Цена]</span> ₽</>}
          </strong>{' '}
          <small>{priceUnitLabel(course.priceUnit)}</small>
        </Row>
        {nextStart && (
          <Row label="Ближайший старт">
            {new Date(nextStart).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', timeZone: 'Europe/Moscow' })}
          </Row>
        )}
      </dl>
      <TrialLink courseKey={courseKey} path={path} className={`${u.btn} ${u.primary} ${u.block}`}>
        Записаться на пробное
      </TrialLink>
      <p className={c.factLinks}>
        <Link href={`/ceny#predmet-${courseKey.split('/')[0]}`}>Все цены</Link>
        <Link href={`/raspisanie?course=${courseKey}`}>Расписание</Link>
      </p>
      {wa && (
        <a className={c.factWa} data-goal="click_whatsapp" href={wa} target="_blank" rel="noopener noreferrer">
          Написать в WhatsApp
        </a>
      )}
    </aside>
  )
}
