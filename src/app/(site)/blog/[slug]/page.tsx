import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Award, CalendarDays, Clock, RefreshCw } from 'lucide-react'
import { getAllCourses } from '../../../../lib/catalog'
import { getAllPosts, getMorePosts, getPost } from '../../../../lib/content'
import { SITE_URL, formatDate, postCategoryLabel } from '../../../../lib/constants'
import { subjectOf } from '../../../../lib/home-data'
import { buildMetadata } from '../../../../lib/seo'
import { getSettings, isDev, isTodo } from '../../../../lib/site'
import { yearsWord } from '../../../../lib/teachers'
import type { Course, Media, Subject, Teacher } from '../../../../payload-types'
import { Breadcrumbs } from '../../../../components/Breadcrumbs'
import { JsonLd } from '../../../../components/JsonLd'
import { Photo } from '../../../../components/Photo'
import { Todo } from '../../../../components/Todo'
import { PostBody, tocOf } from '../../../../components/blog/PostBody'
import { PostCard } from '../../../../components/blog/PostCard'
import { Apply, CourseCard } from '../../../../components/home/Sections'
import { Section } from '../../../../components/catalog/Blocks'
import b from '../../../../components/blog/blog.module.css'
import h from '../../../../components/home/home.module.css'
import c from '../../../../components/catalog/catalog.module.css'
import u from '../../../../components/ui.module.css'

export const revalidate = 86400
export const dynamicParams = true

type Params = { slug: string }

export async function generateStaticParams(): Promise<Params[]> {
  try {
    return (await getAllPosts()).map((p) => ({ slug: p.slug }))
  } catch {
    return []
  }
}

const mediaUrl = (m: unknown): string | null => {
  const url = m && typeof m === 'object' ? ((m as Media).sizes?.og?.url ?? (m as Media).url) : null
  return url ? (url.startsWith('http') ? url : `${SITE_URL}${url}`) : null
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) return {}
  return buildMetadata({
    seo: { ...post.seo, ogImage: post.seo?.ogImage || post.cover },
    path: `/blog/${post.slug}`,
    title: `${post.title} — {Школа}`,
    description: post.excerpt.slice(0, 160),
    ownOgImage: true,
  })
}

export default async function PostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) notFound()
  const path = `/blog/${post.slug}`
  const [settings, more, allCourses] = await Promise.all([getSettings(), getMorePosts(post), getAllCourses()])

  const author = post.author && typeof post.author === 'object' ? (post.author as Teacher) : null
  const authorReal = !!author && !isTodo(author.fullName)
  const authorLive = !!author && (isDev || (author._status === 'published' && author.isPublished))
  const org = {
    '@type': 'EducationalOrganization',
    '@id': `${SITE_URL}/#organization`,
    url: SITE_URL,
    ...(!isTodo(settings.name) && { name: settings.name }),
  }
  const cover = mediaUrl(post.cover)
  const modified = post.updatedAt || post.publishedAt
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    inLanguage: 'ru',
    mainEntityOfPage: `${SITE_URL}${path}`,
    datePublished: post.publishedAt,
    dateModified: modified,
    author:
      authorReal && author
        ? { '@type': 'Person', name: author.fullName, ...(authorLive && { url: `${SITE_URL}/uchitelya/${author.slug}` }), ...(author.position && !isTodo(author.position) && { jobTitle: author.position }) }
        : org,
    publisher: org,
    ...(cover && { image: cover }),
  }

  const toc = tocOf(post.content)
  const courses = (post.relatedCourses ?? []).filter((x): x is Course => typeof x === 'object' && (isDev || x._status === 'published'))
  const subjects = (post.relatedSubjects ?? []).filter((x): x is Subject => typeof x === 'object')
  const first = courses[0]
  const firstSubj = first ? subjectOf(first) : null
  const preselect = first ? (firstSubj ? `${firstSubj.slug}/${first.slug}` : first.slug) : undefined
  const crumbs = [
    { name: 'Главная', href: '/' },
    { name: 'Блог', href: '/blog' },
    { name: post.title, href: path },
  ]
  const updated = formatDate(modified) !== formatDate(post.publishedAt)
  const hasRelated = courses.length > 0 || subjects.length > 0
  let alt = true
  const next = (present: boolean) => {
    const v = alt
    if (present) alt = !alt
    return v
  }
  const relatedAlt = next(hasRelated)
  const moreAlt = next(more.length > 0)
  const applyAlt = alt

  return (
    <div className={c.tightPage}>
      <JsonLd data={ld} />
      <section className={`${c.hero} ${b.articleHero}`} aria-labelledby="h1">
        <div className={u.container}>
          <Breadcrumbs items={crumbs} />
          <span className={c.badge}>{postCategoryLabel(post.category)}</span>
          <h1 id="h1">{post.title}</h1>
          <p className={b.dates}>
            <span>
              <CalendarDays size={16} strokeWidth={1.75} aria-hidden="true" />
              Опубликовано <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
            </span>
            {updated && (
              <span>
                <RefreshCw size={16} strokeWidth={1.75} aria-hidden="true" />
                Обновлено <time dateTime={modified}>{formatDate(modified)}</time>
              </span>
            )}
            {post.readingTime ? (
              <span>
                <Clock size={16} strokeWidth={1.75} aria-hidden="true" />
                {post.readingTime} мин чтения
              </span>
            ) : null}
          </p>
          {authorReal && author && (
            <div className={b.byline}>
              <div className={b.bylinePhoto}>
                <Photo media={author.photo} label="Фото" ratio="1/1" sizes="64px" radius="var(--radius-pill)" />
              </div>
              <div>
                <small>Автор</small>
                <strong>
                  {authorLive ? (
                    <Link href={`/uchitelya/${author.slug}`}>
                      <Todo text={author.fullName} />
                    </Link>
                  ) : (
                    <Todo text={author.fullName} />
                  )}
                </strong>
                {author.position && (
                  <small>
                    <Todo text={author.position} />
                    {author.experienceYears != null ? `, стаж ${author.experienceYears} ${yearsWord(author.experienceYears)}` : ''}
                  </small>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className={u.section} id="article" aria-label="Текст статьи">
        <div className={`${u.container} ${b.layout}`}>
          {toc.length > 1 ? (
            <nav className={b.toc} aria-labelledby="toc-h">
              <h2 id="toc-h">Содержание</h2>
              <ol>
                {toc.map((t) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`}>{t.text}</a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : (
            <span aria-hidden="true" />
          )}
          <div>
            <div style={{ marginBottom: 'var(--space-4)', maxWidth: 760 }}>
              <Photo media={post.cover} label="Обложка статьи" ratio="16/9" sizes="(min-width:1024px) 760px, 100vw" size="hero" />
            </div>
            <PostBody content={post.content} />
            {author && authorReal && (
              <aside className={b.byline} style={{ marginTop: 'var(--space-5)' }} aria-label="Об авторе">
                <Award size={32} strokeWidth={1.75} aria-hidden="true" />
                <div>
                  <small>Статью написал</small>
                  <strong>
                    {authorLive ? <Link href={`/uchitelya/${author.slug}`}>{author.fullName}</Link> : author.fullName}
                  </strong>
                  {author.position && <small>{author.position}</small>}
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>

      {hasRelated && (
        <Section id="course" eyebrow="Подготовка по теме" title="Курс по теме" alt={relatedAlt}>
          {courses.length > 0 ? (
            <div className={h.cards}>
              {courses.map((x) => (
                <CourseCard key={x.id} course={x} trialPath={path} />
              ))}
            </div>
          ) : (
            <div className={b.cta}>
              {subjects.map((s) => (
                <Link key={s.id} className={`${u.btn} ${u.outline}`} href={`/predmety/${s.slug}`}>
                  {s.title}: все курсы
                </Link>
              ))}
            </div>
          )}
          <div className={b.cta}>
            <Link className={`${u.btn} ${u.primary}`} href="#apply">
              Записаться на пробное занятие
            </Link>
          </div>
        </Section>
      )}

      {more.length > 0 && (
        <Section id="more" eyebrow="Блог" title="Ещё статьи" alt={moreAlt}>
          <div className={b.grid}>
            {more.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
          <div className={u.center}>
            <Link className={`${u.btn} ${u.outline}`} href="/blog">
              Все статьи
            </Link>
          </div>
        </Section>
      )}

      <Apply settings={settings} courses={allCourses} preselect={preselect} alt={applyAlt} />
    </div>
  )
}
