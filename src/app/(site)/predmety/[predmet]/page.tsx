import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getCoursesOfSubject, getFaqOf, getSubject, getSubjects, getTeachersOfSubject } from '../../../../lib/catalog'
import { withGlobalFaq } from '../../../../lib/content'
import { getSettings } from '../../../../lib/site'
import { buildMetadata, collectionJsonLd, faqJsonLd, subjectFallback } from '../../../../lib/seo'
import { Breadcrumbs } from '../../../../components/Breadcrumbs'
import { JsonLd } from '../../../../components/JsonLd'
import { Apply, CourseCard, FaqList, TeacherCard } from '../../../../components/home/Sections'
import { CheckList, Intro, Section, StepList } from '../../../../components/catalog/Blocks'
import { lexicalToText } from '../../../../lib/lexical'
import Link from 'next/link'
import h from '../../../../components/home/home.module.css'
import c from '../../../../components/catalog/catalog.module.css'
import u from '../../../../components/ui.module.css'

export const revalidate = 86400
export const dynamicParams = true

type Params = { predmet: string }

export async function generateStaticParams(): Promise<Params[]> {
  try {
    return (await getSubjects()).map((s) => ({ predmet: s.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { predmet } = await params
  const subject = await getSubject(predmet)
  if (!subject) return {}
  return buildMetadata({ seo: subject.seo, path: `/predmety/${subject.slug}`, ...subjectFallback(subject) })
}

export default async function SubjectPage({ params }: { params: Promise<Params> }) {
  const { predmet } = await params
  const subject = await getSubject(predmet)
  if (!subject) notFound()
  const path = `/predmety/${subject.slug}`
  const [settings, courses, teachers, faq] = await Promise.all([
    getSettings(),
    getCoursesOfSubject(subject.id),
    getTeachersOfSubject(subject.id),
    getFaqOf('subjects', subject.id).then(withGlobalFaq),
  ])
  // чередование фона секций после «Как проходят занятия»
  let alt = true
  const teachersAlt = alt
  if (teachers.length) alt = !alt
  const faqAlt = alt
  if (faq.length) alt = !alt
  const applyAlt = alt
  const h1 = subject.h1 || `${subject.title} в Краснодаре`
  const crumbs = [
    { name: 'Главная', href: '/' },
    { name: 'Предметы', href: '/predmety' },
    { name: subject.title, href: path },
  ]
  return (
    <>
      <JsonLd data={collectionJsonLd(h1, path, lexicalToText(subject.intro).split(/(?<=\.)\s/).filter((x) => !/\[[^\]]*\]/.test(x)).join(' ') || null)} />
      <JsonLd data={faqJsonLd(faq)} />
      <section className={c.hero} aria-labelledby="h1">
        <div className={u.container}>
          <Breadcrumbs items={crumbs} />
          <h1 id="h1">{h1}</h1>
          <Intro data={subject.intro} />
          <div className={c.actions}>
            <Link className={`${u.btn} ${u.primary}`} href="#apply">
              Записаться на пробное
            </Link>
            {courses.length > 0 && (
              <Link className={`${u.btn} ${u.outline}`} href="#levels">
                Выбрать уровень
              </Link>
            )}
          </div>
        </div>
      </section>

      {courses.length > 0 && (
        <Section id="levels" eyebrow="Уровни" title={`Курсы: ${subject.title.toLowerCase()}`} alt>
          <div className={h.cards}>
            {courses.map((x) => (
              <CourseCard key={x.id} course={x} trialPath={path} />
            ))}
          </div>
        </Section>
      )}

      {(subject.howItWorks?.length || subject.benefits?.length) ? (
        <section className={u.section} id="how" aria-labelledby="how-h">
          <div className={`${u.container} ${c.two}`}>
            {subject.howItWorks?.length ? (
              <div>
                <h2 id="how-h">Как проходят занятия</h2>
                <StepList rows={subject.howItWorks} />
              </div>
            ) : null}
            {subject.benefits?.length ? (
              <div>
                <h2>Что вы получите</h2>
                <CheckList rows={subject.benefits} />
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {teachers.length > 0 && (
        <Section id="teachers" eyebrow="Учителя" title={`Учителя: ${subject.title.toLowerCase()}`} alt={teachersAlt}>
          <div className={h.teachers}>
            {teachers.map((t) => (
              <TeacherCard key={t.id} teacher={t} />
            ))}
          </div>
        </Section>
      )}

      {faq.length > 0 && (
        <Section id="faq" eyebrow="Вопросы" title="Вопросы и ответы" alt={faqAlt}>
          <div className={c.block}>
            <FaqList faq={faq} />
          </div>
        </Section>
      )}

      <Apply settings={settings} courses={courses} alt={applyAlt} />
    </>
  )
}
