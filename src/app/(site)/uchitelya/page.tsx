import type { Metadata } from 'next'
import { getSettings, isTodo } from '../../../lib/site'
import { getAllTeachers } from '../../../lib/teachers'
import { getSubjects } from '../../../lib/catalog'
import { buildMetadata, collectionJsonLd } from '../../../lib/seo'
import { Breadcrumbs } from '../../../components/Breadcrumbs'
import { JsonLd } from '../../../components/JsonLd'
import { Todo } from '../../../components/Todo'
import { TeacherCard } from '../../../components/home/Sections'
import { TeacherFilter } from '../../../components/catalog/TeacherFilter'
import t from '../../../components/catalog/teachers.module.css'
import c from '../../../components/catalog/catalog.module.css'
import u from '../../../components/ui.module.css'

export const revalidate = 86400

const PATH = '/uchitelya'
const CRUMBS = [
  { name: 'Главная', href: '/' },
  { name: 'Учителя', href: PATH },
]

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings()
  const school = isTodo(settings.name) ? '' : ` ${settings.name}`
  return buildMetadata({
    seo: null,
    path: PATH,
    title: `Учителя школы${school} в Краснодаре`,
    description: 'Преподаватели школы в Краснодаре: предметы, стаж, образование и подтверждённые достижения. Запись на пробное занятие.',
  })
}

export default async function TeachersIndex() {
  const [settings, teachers, subjects] = await Promise.all([getSettings(), getAllTeachers(), getSubjects()])
  const slugsOf = (x: (typeof teachers)[number]) =>
    (x.subjects ?? []).map((s) => (typeof s === 'object' ? s.slug : '')).filter(Boolean)
  const used = new Set(teachers.flatMap(slugsOf))
  const chips = subjects.filter((s) => used.has(s.slug)).map((s) => ({ slug: s.slug, title: s.title }))
  const name = settings.name
  return (
    <>
      <JsonLd
        data={{
          ...collectionJsonLd(
            'Учителя школы в Краснодаре',
            PATH,
            null,
            teachers.filter((x) => !isTodo(x.fullName)).map((x) => ({ name: x.fullName, href: `${PATH}/${x.slug}` })),
          ),
        }}
      />
      <section className={c.hero} aria-labelledby="h1">
        <div className={u.container}>
          <Breadcrumbs items={CRUMBS} />
          <h1 id="h1">
            Учителя <Todo text={name} /> в Краснодаре
          </h1>
          <div className={c.intro}>
            <p>Преподаватели, которые ведут занятия: предметы и стаж указаны на странице каждого учителя. Наведите на фото или нажмите на него, чтобы увеличить.</p>
          </div>
        </div>
      </section>
      <section className={`${u.section} ${u.sectionAlt}`} aria-label="Список учителей">
        <div className={u.container}>
          {teachers.length === 0 ? (
            <p>Список учителей скоро появится.</p>
          ) : (
            <TeacherFilter
              chips={chips}
              cls={t.grid}
              items={teachers.map((x) => ({ id: x.id, subjects: slugsOf(x), node: <TeacherCard teacher={x} level={2} /> }))}
            />
          )}
        </div>
      </section>
    </>
  )
}
