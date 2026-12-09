import { getAllPosts } from '../../lib/content'
import { PAGE_SIZE, POST_CATEGORIES, SITE_URL } from '../../lib/constants'
import { collectionJsonLd } from '../../lib/seo'
import { getSettings, isTodo } from '../../lib/site'
import { Breadcrumbs } from '../Breadcrumbs'
import { JsonLd } from '../JsonLd'
import { FilteredList, type ListItem } from '../lists/FilteredList'
import { Pagination } from '../lists/Pagination'
import { PostCard } from './PostCard'
import b from './blog.module.css'
import c from '../catalog/catalog.module.css'
import u from '../ui.module.css'

const BASE = '/blog'

export const blogPageCount = (total: number) => Math.max(1, Math.ceil(total / PAGE_SIZE))
export const getPostsTotal = async () => (await getAllPosts()).length

export async function BlogView({ page }: { page: number }) {
  const [settings, posts] = await Promise.all([getSettings(), getAllPosts()])
  const pages = blogPageCount(posts.length)
  const items: ListItem[] = posts.map((p, i) => ({
    id: p.id,
    keys: [p.category],
    page: Math.floor(i / PAGE_SIZE) + 1,
    node: <PostCard post={p} level={2} />,
  }))
  const used = new Set(posts.map((p) => p.category))
  const chips = POST_CATEGORIES.filter((x) => used.has(x.value)).map((x) => ({ key: x.value, title: x.label }))
  const pagePosts = posts.filter((_, i) => Math.floor(i / PAGE_SIZE) + 1 === page)
  const path = page > 1 ? `${BASE}/page/${page}` : BASE
  const crumbs = [
    { name: 'Главная', href: '/' },
    { name: 'Блог', href: BASE },
  ]
  if (page > 1) crumbs.push({ name: `Страница ${page}`, href: path })
  const name = 'Блог о подготовке к ЕГЭ и ОГЭ'
  const blogLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name,
    url: `${SITE_URL}${BASE}`,
    inLanguage: 'ru',
    ...(!isTodo(settings.name) && { publisher: { '@type': 'EducationalOrganization', '@id': `${SITE_URL}/#organization`, name: settings.name } }),
    blogPost: pagePosts.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE_URL}${BASE}/${p.slug}`, datePublished: p.publishedAt })),
  }
  return (
    <div className={c.tightPage}>
      <JsonLd data={blogLd} />
      <JsonLd data={collectionJsonLd(name, path, null, pagePosts.map((p) => ({ name: p.title, href: `${BASE}/${p.slug}` })))} />
      <section className={c.hero} aria-labelledby="h1">
        <div className={u.container}>
          <Breadcrumbs items={crumbs} />
          <h1 id="h1">Блог школы: подготовка к ЕГЭ и ОГЭ{page > 1 ? `, страница ${page}` : ''}</h1>
          <div className={c.intro}>
            <p>Разборы экзаменов, советы родителям и ответы на частые вопросы. Статьи пишут учителя школы.</p>
          </div>
        </div>
      </section>
      <section className={`${u.section} ${u.sectionAlt}`} id="list" aria-label="Статьи блога">
        <div className={u.container}>
          {posts.length === 0 ? (
            <p>Статьи скоро появятся.</p>
          ) : (
            <FilteredList
              param="rubrika"
              basePath={BASE}
              allLabel="Все рубрики"
              filterLabel="Фильтр по рубрике"
              emptyText="В этой рубрике пока нет статей."
              chips={chips}
              items={items}
              currentPage={page}
              perPage={PAGE_SIZE}
              gridClass={b.grid}
              pagination={<Pagination base={BASE} page={page} pages={pages} />}
            />
          )}
        </div>
      </section>
    </div>
  )
}
