import { ExternalLink } from 'lucide-react'
import type { Course, Review, Teacher } from '../../payload-types'
import { getAllCourses, getSubjects } from '../../lib/catalog'
import { getPublishedReviews } from '../../lib/content'
import { PAGE_SIZE, SITE_URL } from '../../lib/constants'
import { subjectOf } from '../../lib/home-data'
import { getSettings, isDev, isTodo } from '../../lib/site'
import { Breadcrumbs } from '../Breadcrumbs'
import { JsonLd } from '../JsonLd'
import { Section } from '../catalog/Blocks'
import { FilteredList, type ListItem } from '../lists/FilteredList'
import { Pagination } from '../lists/Pagination'
import { ReviewItem, Stars, type ReviewView } from './ReviewItem'
import c from '../catalog/catalog.module.css'
import r from './reviews.module.css'
import u from '../ui.module.css'

const BASE = '/otzyvy'
const hasTodo = (v?: string | null) => !v || /\[[^\]]*\]/.test(v)

export const reviewPageCount = (total: number) => Math.max(1, Math.ceil(total / PAGE_SIZE))
export const getReviewsTotal = async () => (await getPublishedReviews()).length

export async function ReviewsView({ page }: { page: number }) {
  const [settings, reviews, courses, subjects] = await Promise.all([getSettings(), getPublishedReviews(), getAllCourses(), getSubjects()])
  const courseById = new Map<number, Course>(courses.map((x) => [x.id, x]))
  const subjectSlugById = new Map(subjects.map((s) => [s.id, s.slug]))
  const teacherVisible = (t: Teacher) => isDev || (t._status === 'published' && t.isPublished)

  const views = reviews.map((rv: Review): ReviewView & { subjectSlugs: string[] } => {
    const course = rv.course && typeof rv.course === 'object' ? rv.course : null
    const teacher = rv.teacher && typeof rv.teacher === 'object' ? rv.teacher : null
    const full = course ? courseById.get(course.id) : undefined
    const subj = full ? subjectOf(full) : null
    const slugs = new Set<string>()
    if (subj) slugs.add(subj.slug)
    for (const s of teacher?.subjects ?? []) {
      const id = typeof s === 'object' ? s.id : s
      const slug = subjectSlugById.get(id)
      if (slug) slugs.add(slug)
    }
    return {
      id: rv.id,
      name: rv.authorName,
      role: rv.authorRole,
      text: rv.text,
      rating: rv.rating ?? null,
      isSample: rv.isSample === true,
      date: rv.reviewDate,
      course: course ? { title: course.title, href: full && subj ? `/predmety/${subj.slug}/${full.slug}` : null } : null,
      teacher: teacher ? { name: teacher.fullName, href: teacherVisible(teacher) ? `/uchitelya/${teacher.slug}` : null } : null,
      subjectSlugs: [...slugs],
    }
  })

  const pages = reviewPageCount(views.length)
  const items: ListItem[] = views.map((v, i) => ({
    id: v.id,
    keys: v.subjectSlugs,
    page: Math.floor(i / PAGE_SIZE) + 1,
    node: <ReviewItem v={v} />,
  }))
  const used = new Set(views.flatMap((v) => v.subjectSlugs))
  const chips = subjects.filter((s) => used.has(s.slug)).map((s) => ({ key: s.slug, title: s.title }))

  // JSON-LD: Review по каждому отзыву страницы; AggregateRating только при ≥5 отзывах и оценке у всех
  const org = { '@type': 'EducationalOrganization', '@id': `${SITE_URL}/#organization`, ...(!isTodo(settings.name) && { name: settings.name }), url: SITE_URL }
  const pageViews = views.filter((_, i) => Math.floor(i / PAGE_SIZE) + 1 === page)
  const reviewLd = pageViews
    .filter((v) => !v.isSample && !hasTodo(v.name) && !hasTodo(v.text))
    .map((v) => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: v.name },
      datePublished: v.date.slice(0, 10),
      reviewBody: v.text,
      ...(v.rating && { reviewRating: { '@type': 'Rating', ratingValue: v.rating, bestRating: 5, worstRating: 1 } }),
      itemReviewed: org,
    }))
  const real = views.filter((v) => !v.isSample)
  const allRated = real.length >= 5 && real.every((v) => v.rating)
  const avg = allRated ? real.reduce((s, v) => s + (v.rating ?? 0), 0) / real.length : 0
  const aggregate = allRated
    ? { '@context': 'https://schema.org', ...org, aggregateRating: { '@type': 'AggregateRating', ratingValue: Math.round(avg * 10) / 10, reviewCount: real.length, bestRating: 5, worstRating: 1 } }
    : null

  const yandex = settings.yandexMapsUrl
  const gis = settings.twoGisUrl
  const crumbs = [
    { name: 'Главная', href: '/' },
    { name: 'Отзывы', href: BASE },
  ]
  if (page > 1) crumbs.push({ name: `Страница ${page}`, href: `${BASE}/page/${page}` })

  return (
    <div className={c.tightPage}>
      <JsonLd data={aggregate} />
      <JsonLd data={reviewLd.length ? { '@context': 'https://schema.org', '@graph': reviewLd } : null} />
      <section className={c.hero} aria-labelledby="h1">
        <div className={u.container}>
          <Breadcrumbs items={crumbs} />
          <h1 id="h1">Отзывы родителей и учеников{page > 1 ? `, страница ${page}` : ''}</h1>
          <div className={c.intro}>
            <p>Что говорят о занятиях родители и ученики. Показываем только опубликованные отзывы: у каждого указаны курс или учитель, к которым он относится.</p>
          </div>
          {allRated && (
            <p className={r.summary}>
              <Stars value={Math.round(avg)} />
              <span>
                {(Math.round(avg * 10) / 10).toLocaleString('ru-RU')} из 5 по {real.length} отзывам
              </span>
            </p>
          )}
        </div>
      </section>

      <section className={`${u.section} ${u.sectionAlt}`} id="list" aria-label="Список отзывов">
        <div className={u.container}>
          {views.some((v) => v.isSample) && (
            <p className={r.sampleNote}>Отзывы-образцы, скоро заменим на реальные</p>
          )}
          {views.length === 0 ? (
            <p className={r.leave}>Отзывы скоро появятся. Пока вы можете прочитать отзывы о школе на Яндекс Картах и в 2ГИС.</p>
          ) : (
            <FilteredList
              param="predmet"
              basePath={BASE}
              allLabel="Все предметы"
              filterLabel="Фильтр по предмету"
              emptyText="По этому предмету пока нет отзывов."
              chips={chips}
              items={items}
              currentPage={page}
              perPage={PAGE_SIZE}
              gridClass={r.grid}
              pagination={<Pagination base={BASE} page={page} pages={pages} />}
            />
          )}
        </div>
      </section>

      <Section id="leave" eyebrow="Ваше мнение" title="Оставить отзыв">
        <div className={r.leave}>
          <p>Напишите о школе на независимых картах. Отзывы там видят все, а мы читаем каждый и отвечаем.</p>
          {(yandex || gis) ? (
            <div className={r.leaveLinks}>
              {yandex && (
                <a className={`${u.btn} ${u.outline}`} href={yandex} target="_blank" rel="noopener noreferrer">
                  Отзыв на Яндекс Картах <ExternalLink size={20} strokeWidth={1.75} aria-hidden="true" />
                </a>
              )}
              {gis && (
                <a className={`${u.btn} ${u.outline}`} href={gis} target="_blank" rel="noopener noreferrer">
                  Отзыв в 2ГИС <ExternalLink size={20} strokeWidth={1.75} aria-hidden="true" />
                </a>
              )}
            </div>
          ) : isDev ? (
            <div className={r.leaveLinks}>
              <span className="todo">[Ссылка на Яндекс Карты]</span>
              <span className="todo">[Ссылка на 2ГИС]</span>
            </div>
          ) : null}
        </div>
      </Section>
    </div>
  )
}
