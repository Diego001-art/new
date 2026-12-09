import type { Metadata } from 'next'
import { buildMetadata } from '../../../lib/seo'
import { getSettings, isTodo, telHref } from '../../../lib/site'
import { getSlots } from '../../../lib/schedule'
import { getAllCourses } from '../../../lib/catalog'
import { Breadcrumbs } from '../../../components/Breadcrumbs'
import { Todo } from '../../../components/Todo'
import { Apply } from '../../../components/home/Sections'
import { ScheduleBoard } from '../../../components/schedule/ScheduleBoard'
import p from '../../../components/pricing/pricing.module.css'
import c from '../../../components/catalog/catalog.module.css'
import u from '../../../components/ui.module.css'

/** ISR 600 с + on-demand при изменении Schedule (hooks/revalidate.ts). */
export const revalidate = 600

const PATH = '/raspisanie'
const CRUMBS = [
  { name: 'Главная', href: '/' },
  { name: 'Расписание', href: PATH },
]

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    seo: null,
    path: PATH,
    title: 'Расписание занятий в Краснодаре — [Школа]',
    description: 'Расписание занятий по дням недели: предметы, уровни, очно и онлайн, учителя и свободные места. Запись на пробное занятие.',
  })
}

export default async function SchedulePage() {
  const [settings, slots, courses] = await Promise.all([getSettings(), getSlots(), getAllCourses()])
  const phone = settings.phone
  const phoneNode = isTodo(phone) ? <Todo text={phone || '[Телефон]'} /> : <a href={telHref(phone) ?? undefined} data-goal="click_phone">позвоните {phone}</a>
  const callNode = isTodo(phone) ? <>позвоните <Todo text={phone || '[Телефон]'} /></> : phoneNode
  return (
    <div className={c.tightPage}>
      <section className={c.hero} aria-labelledby="h1">
        <div className={u.container}>
          <Breadcrumbs items={CRUMBS} />
          <h1 id="h1">Расписание занятий</h1>
          <div className={c.intro}>
            <p>Занятия по дням недели. Выберите предмет, уровень и формат, затем запишитесь на пробное занятие.</p>
          </div>
        </div>
      </section>

      <section className={`${u.section} ${u.sectionAlt}`} id="timetable" aria-label="Расписание">
        <div className={u.container}>
          {slots.length === 0 ? (
            <div className={p.empty}>
              <p>Расписание обновляется, {callNode}.</p>
            </div>
          ) : (
            <ScheduleBoard slots={slots} phone={callNode} />
          )}
        </div>
      </section>

      <Apply settings={settings} courses={courses} />
    </div>
  )
}
