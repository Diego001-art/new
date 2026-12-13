import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FileText } from 'lucide-react'
import { getAllCourses } from '../../../../lib/catalog'
import { getRelatedPosts } from '../../../../lib/content'
import { subjectOf } from '../../../../lib/home-data'
import { lexicalToText } from '../../../../lib/lexical'
import { buildMetadata, personJsonLd } from '../../../../lib/seo'
import { getSettings, isTodo } from '../../../../lib/site'
import { getAllTeachers, getCoursesOfTeacher, getReviewsOfTeacher, getTeacher, yearsWord, experienceText } from '../../../../lib/teachers'
import type { Media } from '../../../../payload-types'
import { Breadcrumbs } from '../../../../components/Breadcrumbs'
import { JsonLd } from '../../../../components/JsonLd'
import { Photo } from '../../../../components/Photo'
import { Todo } from '../../../../components/Todo'
import { PostCard } from '../../../../components/blog/PostCard'
import b from '../../../../components/blog/blog.module.css'
import { Apply, CourseCard, ReviewCard } from '../../../../components/home/Sections'
import { Section } from '../../../../components/catalog/Blocks'
import h from '../../../../components/home/home.module.css'
import t from '../../../../components/catalog/teachers.module.css'
import c from '../../../../components/catalog/catalog.module.css'
import u from '../../../../components/ui.module.css'

export const revalidate = 86400
export const dynamicParams = true

type Params = { slug: string }

export async function generateStaticParams(): Promise<Params[]> {
  try {
    return (await getAllTeachers()).map((x) => ({ slug: x.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const teacher = await getTeacher(slug)
  if (!teacher) return {}
  const subjects = (teacher.subjects ?? []).map((s) => (typeof s === 'object' ? s.title.toLowerCase() : '')).filter(Boolean).join(', ')
  // у заглушки имени различитель — slug, чтобы title/description не дублировались
  const who = isTodo(teacher.fullName) ? `Учитель ${teacher.slug}` : teacher.fullName
  const years = teacher.experienceYears != null ? ` Стаж ${experienceText(teacher)}.` : ''
  return buildMetadata({
    seo: { ...teacher.seo, ogImage: teacher.seo?.ogImage || teacher.photo },
    path: `/uchitelya/${teacher.slug}`,
    title: `${who}: ${isTodo(teacher.fullName) ? '' : 'преподаватель, '}${subjects} в Краснодаре`,
    description: `${who}, ${subjects ? `преподаватель: ${subjects}` : 'преподаватель школы'} в Краснодаре.${years} Образование, достижения учеников, пробное занятие.`.slice(0, 160),
  })
}

const paragraphs = (bio: unknown) =>
  ((bio as { root?: { children?: unknown[] } } | null)?.root?.children ?? [])
    .map((n) => lexicalToText({ root: { type: 'root', children: [n] } }))
    .filter(Boolean)

const isImage = (m: Media) => !!m.mimeType?.startsWith('image/')

export default async function TeacherPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const teacher = await getTeacher(slug)
  if (!teacher) notFound()
  const path = `/uchitelya/${teacher.slug}`
  const [settings, courses, reviews, posts, allCourses] = await Promise.all([
    getSettings(),
    getCoursesOfTeacher(teacher.id),
    getReviewsOfTeacher(teacher.id),
    getRelatedPosts({
      authorId: teacher.id,
      subjectIds: (teacher.subjects ?? []).map((x) => (typeof x === 'object' ? x.id : x)),
    }),
    getAllCourses(),
  ])
  const subjects = (teacher.subjects ?? []).filter((s) => typeof s === 'object')
  const crumbs = [
    { name: 'Главная', href: '/' },
    { name: 'Учителя', href: '/uchitelya' },
    { name: teacher.fullName, href: path },
  ]
  const bio = paragraphs(teacher.bio)
  const diplomas = teacher.diplomas ?? []
  // только подтверждённые достижения: есть ссылка на источник или файл
  const achievements = (teacher.achievements ?? []).filter((a) => a.sourceUrl || a.proofFile)
  const first = courses[0] ?? null
  const firstSubj = first ? subjectOf(first) : null
  const preselect = first ? (firstSubj ? `${firstSubj.slug}/${first.slug}` : first.slug) : undefined
  const applyCourses = allCourses.length ? allCourses : courses
  const edu = teacher.education ?? []
  let alt = false
  const next = (present: boolean) => {
    const v = alt
    if (present) alt = !alt
    return v
  }
  const eduAlt = next(edu.length > 0 || diplomas.length > 0)
  const achAlt = next(achievements.length > 0)
  const coursesAlt = next(courses.length > 0)
  const reviewsAlt = next(reviews.length > 0)
  const postsAlt = next(posts.length > 0)
  const applyAlt = alt
  return (
    <div className={c.tightPage}>
      <JsonLd data={personJsonLd(teacher, path)} />
      <section className={c.hero} aria-labelledby="h1">
        <div className={u.container}>
          <Breadcrumbs items={crumbs} />
          <div className={t.profile}>
            <div className={`${t.photo} ${u.zoom}`} tabIndex={teacher.photo ? 0 : -1} aria-label={teacher.photo ? `Фото: ${teacher.fullName}, нажмите, чтобы увеличить` : undefined}>
              <Photo media={teacher.photo} label="Фото учителя" ratio="4/5" sizes="360px" priority />
            </div>
            <div>
              <h1 id="h1">
                <Todo text={teacher.fullName} />
              </h1>
              {teacher.position && (
                <p className={t.pos}>
                  <Todo text={teacher.position} />
                </p>
              )}
              {subjects.length > 0 && (
                <div className={t.chipsRow}>
                  {subjects.map((s) => (
                    <Link key={s.id} href={`/predmety/${s.slug}`}>
                      {s.title}
                    </Link>
                  ))}
                </div>
              )}
              <dl className={t.keyFacts}>
                <div>
                  <dt>Стаж</dt>
                  <dd>
                    {teacher.experienceYears == null ? (
                      <span className="todo">6</span>
                    ) : (
                      experienceText(teacher)
                    )}
                  </dd>
                </div>
                {edu[0] && (
                  <div>
                    <dt>Образование</dt>
                    <dd>
                      <Todo text={edu[0].institution} />
                    </dd>
                  </div>
                )}
                {courses.length > 0 && (
                  <div>
                    <dt>Ведёт курсы</dt>
                    <dd>{courses.length}</dd>
                  </div>
                )}
              </dl>
              {teacher.quote && <blockquote className={t.quote}>{teacher.quote}</blockquote>}
              <div className={t.cta}>
                <Link className={`${u.btn} ${u.primary}`} href="#apply">
                  Записаться на пробное к этому учителю
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {bio.length > 0 && (
        <Section id="bio" eyebrow="Об учителе" title="Биография">
          <div className={t.bio}>
            {bio.map((p, i) => (
              <p key={i}>
                <Todo text={p} />
              </p>
            ))}
          </div>
        </Section>
      )}

      {(edu.length > 0 || diplomas.length > 0) && (
        <Section id="education" eyebrow="Квалификация" title="Образование и дипломы" alt={eduAlt}>
          <div className={t.two}>
            {edu.length > 0 && (
              <div>
                <h3>Образование</h3>
                <ul className={t.list} style={{ marginTop: 16 }}>
                  {edu.map((e, i) => (
                    <li key={e.id ?? i}>
                      <strong>
                        <Todo text={e.institution} />
                      </strong>
                      <span>{[e.speciality, e.yearTo && `окончание ${e.yearTo}`].filter(Boolean).join(', ')}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {diplomas.length > 0 && (
              <div>
                <h3>Дипломы и сертификаты</h3>
                <ul className={t.docs} style={{ marginTop: 16 }}>
                  {diplomas.map((d, i) => {
                    const f = d.file && typeof d.file === 'object' ? d.file : null
                    return (
                      <li className={t.doc} key={d.id ?? i}>
                        {f && isImage(f) && f.url ? (
                          <span className={t.thumb}>
                            <Image src={f.sizes?.card?.url ?? f.url} alt={f.alt || d.title} fill sizes="72px" />
                          </span>
                        ) : (
                          <span className={t.docIcon}>
                            <FileText size={28} strokeWidth={1.75} aria-hidden="true" />
                          </span>
                        )}
                        <span className={t.docText}>
                          {f?.url ? (
                            <a href={f.url} target="_blank" rel="noopener">
                              <Todo text={d.title} />
                            </a>
                          ) : (
                            <strong>
                              <Todo text={d.title} />
                            </strong>
                          )}
                          <small>{[d.issuedBy, d.year].filter(Boolean).join(', ')}</small>
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
          </div>
        </Section>
      )}

      {achievements.length > 0 && (
        <Section id="achievements" eyebrow="Результаты" title="Достижения учеников" alt={achAlt}>
          <ul className={t.list}>
            {achievements.map((a, i) => {
              const f = a.proofFile && typeof a.proofFile === 'object' ? a.proofFile : null
              const href = a.sourceUrl || f?.url
              return (
                <li key={a.id ?? i}>
                  <strong>
                    <Todo text={a.text} />
                  </strong>
                  <small>
                    {a.year ? `${a.year}. ` : ''}
                    {href && (
                      <a href={href} target="_blank" rel="noopener noreferrer">
                        Подтверждение
                      </a>
                    )}
                  </small>
                </li>
              )
            })}
          </ul>
        </Section>
      )}

      {courses.length > 0 && (
        <Section id="courses" eyebrow="Курсы" title="Какие курсы ведёт" alt={coursesAlt}>
          <div className={h.cards}>
            {courses.map((x) => (
              <CourseCard key={x.id} course={x} trialPath={path} />
            ))}
          </div>
        </Section>
      )}

      {reviews.length > 0 && (
        <Section id="reviews" eyebrow="Отзывы" title="Отзывы об учителе" alt={reviewsAlt}>
          <div className={h.reviews}>
            {reviews.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </div>
        </Section>
      )}

      {posts.length > 0 && (
        <Section id="posts" eyebrow="Блог" title="Статьи по теме" alt={postsAlt}>
          <div className={b.grid}>
            {posts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </Section>
      )}

      <Apply settings={settings} courses={applyCourses} preselect={preselect} alt={applyAlt} />
    </div>
  )
}
