import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import {
  getAllCourses,
  getCourse,
  getCoursesOfSubject,
  getFaqOf,
  getReviewsOfCourse,
  getTeachersOfCourse,
  levelShort,
} from '../../../../../lib/catalog'
import { subjectOf } from '../../../../../lib/home-data'
import { getSettings } from '../../../../../lib/site'
import { buildMetadata, courseFallback, courseJsonLd, faqJsonLd } from '../../../../../lib/seo'
import { Breadcrumbs } from '../../../../../components/Breadcrumbs'
import { JsonLd } from '../../../../../components/JsonLd'
import { Apply, FaqList, ReviewCard, TeacherCard } from '../../../../../components/home/Sections'
import { CheckList, FactList, Intro, Section, StepList } from '../../../../../components/catalog/Blocks'
import { TrialLink } from '../../../../../components/TrialLink'
import h from '../../../../../components/home/home.module.css'
import c from '../../../../../components/catalog/catalog.module.css'
import u from '../../../../../components/ui.module.css'

export const revalidate = 3600
export const dynamicParams = true

type Params = { predmet: string; uroven: string }

export async function generateStaticParams(): Promise<Params[]> {
  try {
    return (await getAllCourses())
      .map((x) => ({ predmet: subjectOf(x)?.slug ?? '', uroven: x.slug }))
      .filter((p) => p.predmet)
  } catch {
    return []
  }
}

const badge = (kind?: string | null, level?: string) =>
  kind === 'class' ? 'Школьная программа' : level === 'oge' ? 'Экзамен 9 класс' : 'Экзамен 11 класс'

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { predmet, uroven } = await params
  const found = await getCourse(predmet, uroven)
  if (!found) return {}
  return buildMetadata({
    seo: found.course.seo,
    path: `/predmety/${found.subject.slug}/${found.course.slug}`,
    ...courseFallback(found.course, found.subject),
  })
}

export default async function CoursePage({ params }: { params: Promise<Params> }) {
  const { predmet, uroven } = await params
  const found = await getCourse(predmet, uroven)
  if (!found) notFound()
  const { subject, course } = found
  const hubPath = `/predmety/${subject.slug}`
  const path = `${hubPath}/${course.slug}`
  const [settings, siblings, teachers, reviews, faq] = await Promise.all([
    getSettings(),
    getCoursesOfSubject(subject.id),
    getTeachersOfCourse(course),
    getReviewsOfCourse(course.id),
    getFaqOf('courses', course.id),
  ])
  const others = siblings.filter((x) => x.id !== course.id)
  const crumbs = [
    { name: 'Главная', href: '/' },
    { name: 'Предметы', href: '/predmety' },
    { name: subject.title, href: hubPath },
    { name: levelShort(course), href: path },
  ]
  // чередование фона: аудитория (plain) → программа (alt) → формат (plain) → шаги (alt) → дальше по наличию блоков
  let alt = false
  const next = (present: boolean) => {
    const v = alt
    if (present) alt = !alt
    return v
  }
  const teachersAlt = next(teachers.length > 0)
  const reviewsAlt = next(reviews.length > 0)
  const faqAlt = next(faq.length > 0)
  const applyAlt = alt
  return (
    <>
      <JsonLd data={courseJsonLd(course, path)} />
      <JsonLd data={faqJsonLd(faq)} />
      <section className={c.hero} aria-labelledby="h1">
        <div className={u.container}>
          <Breadcrumbs items={crumbs} />
          <span className={c.badge}>{badge(course.levelKind, course.level)}</span>
          <h1 id="h1">{course.h1 || course.title}</h1>
          <Intro data={course.description} />
          <div className={c.actions}>
            <TrialLink courseKey={`${subject.slug}/${course.slug}`} path={path} className={`${u.btn} ${u.primary}`}>
              Записаться на пробное
            </TrialLink>
            <Link className={`${u.btn} ${u.outline}`} href={hubPath}>
              Все курсы: {subject.title.toLowerCase()}
            </Link>
          </div>
        </div>
      </section>

      {course.audience?.length ? (
        <Section id="audience" eyebrow="Курс" title="Для кого">
          <div className={c.block}>
            <CheckList rows={course.audience} />
          </div>
        </Section>
      ) : null}

      {course.programme?.length ? (
        <Section id="programme" eyebrow="Курс" title="Программа курса" alt>
          <div className={c.block}>
            <StepList rows={course.programme.map((p) => ({ id: p.id, text: p.title }))} />
          </div>
        </Section>
      ) : null}

      {course.formatInfo?.length ? (
        <Section id="format" eyebrow="Занятия" title="Формат и цена">
          <FactList rows={course.formatInfo} />
        </Section>
      ) : null}

      {course.steps?.length ? (
        <Section id="start" eyebrow="Запись" title="Как начать" alt>
          <div className={c.block}>
            <StepList rows={course.steps} />
          </div>
        </Section>
      ) : null}

      {teachers.length > 0 && (
        <Section id="teachers" eyebrow="Учителя" title="Кто ведёт курс" alt={teachersAlt}>
          <div className={h.teachers}>
            {teachers.map((t) => (
              <TeacherCard key={t.id} teacher={t} />
            ))}
          </div>
        </Section>
      )}

      {reviews.length > 0 && (
        <Section id="reviews" eyebrow="Отзывы" title="Отзывы о курсе" alt={reviewsAlt}>
          <div className={h.reviews}>
            {reviews.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </div>
          <div className={u.center}>
            <Link className={`${u.btn} ${u.outline}`} href="/otzyvy">
              Все отзывы
            </Link>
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

      <Apply settings={settings} courses={siblings} preselect={`${subject.slug}/${course.slug}`} alt={applyAlt} />

      <Section id="levels" eyebrow={subject.title} title="Другие уровни" alt={!applyAlt}>
        {others.length > 0 && (
          <ul className={c.others}>
            {others.map((x) => (
              <li key={x.id}>
                <Link href={`${hubPath}/${x.slug}`}>
                  <span>
                    {x.title}
                    <small>{badge(x.levelKind, x.level)}</small>
                  </span>
                  <ArrowRight size={20} strokeWidth={1.75} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div className={c.hub}>
          <Link className={`${u.btn} ${u.secondary}`} href={hubPath}>
            Все курсы по предмету: {subject.title.toLowerCase()}
          </Link>
        </div>
      </Section>
    </>
  )
}
