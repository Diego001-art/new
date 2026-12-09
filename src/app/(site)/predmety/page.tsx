import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getAllCourses, getSubjects, levelShort } from '../../../lib/catalog'
import { subjectOf } from '../../../lib/home-data'
import { buildMetadata, collectionJsonLd } from '../../../lib/seo'
import { Breadcrumbs } from '../../../components/Breadcrumbs'
import { JsonLd } from '../../../components/JsonLd'
import c from '../../../components/catalog/catalog.module.css'
import u from '../../../components/ui.module.css'

export const revalidate = 86400

const PATH = '/predmety'
const CRUMBS = [
  { name: 'Главная', href: '/' },
  { name: 'Предметы', href: PATH },
]

export async function generateMetadata(): Promise<Metadata> {
  const subjects = await getSubjects()
  const names = subjects.map((s) => s.title.toLowerCase()).join(', ')
  return buildMetadata({
    seo: null,
    path: PATH,
    title: `Предметы и курсы в Краснодаре${names ? `: ${names}` : ''}`,
    description: `Курсы для школьников в Краснодаре${names ? `: ${names}` : ''}. Школьная программа, ОГЭ и ЕГЭ. Запись на пробное занятие.`,
  })
}

export default async function SubjectsIndex() {
  const [subjects, courses] = await Promise.all([getSubjects(), getAllCourses()])
  return (
    <>
      <JsonLd
        data={collectionJsonLd(
          'Предметы и курсы',
          PATH,
          null,
          subjects.map((s) => ({ name: s.title, href: `${PATH}/${s.slug}` })),
        )}
      />
      <section className={c.hero} aria-labelledby="h1">
        <div className={u.container}>
          <Breadcrumbs items={CRUMBS} />
          <h1 id="h1">Предметы и курсы для школьников в Краснодаре</h1>
          <div className={c.intro}>
            <p>Выберите предмет, затем класс или экзамен. На каждый курс можно записаться на пробное занятие.</p>
          </div>
        </div>
      </section>
      <section className={`${u.section} ${u.sectionAlt}`} aria-label="Список предметов">
        <div className={u.container}>
          <div className={c.subjects}>
            {subjects.map((s) => {
              const levels = courses.filter((x) => subjectOf(x)?.id === s.id)
              return (
                <article className={c.subject} key={s.id}>
                  <h2>
                    <Link href={`${PATH}/${s.slug}`}>{s.title}</Link>
                  </h2>
                  {s.shortDescription && <p>{s.shortDescription}</p>}
                  {levels.length > 0 && (
                    <ul className={c.chips} aria-label={`Уровни: ${s.title}`}>
                      {levels.map((l) => (
                        <li key={l.id}>
                          <Link href={`${PATH}/${s.slug}/${l.slug}`}>{levelShort(l)}</Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  <Link className={`${u.btn} ${u.secondary} ${c.more}`} href={`${PATH}/${s.slug}`}>
                    Все курсы: {s.title.toLowerCase()} <ArrowRight size={20} strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </article>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
