import type { Metadata } from 'next'
import { FAQ_CATEGORIES } from '../../../lib/constants'
import { getFaqPageItems } from '../../../lib/content'
import { getAllCourses } from '../../../lib/catalog'
import { lexicalToText } from '../../../lib/lexical'
import { buildMetadata, faqJsonLd } from '../../../lib/seo'
import { getSettings } from '../../../lib/site'
import { Breadcrumbs } from '../../../components/Breadcrumbs'
import { JsonLd } from '../../../components/JsonLd'
import { Apply, WithHelp } from '../../../components/home/Sections'
import { FaqExplorer, type FaqGroup } from '../../../components/faq/FaqExplorer'
import c from '../../../components/catalog/catalog.module.css'
import u from '../../../components/ui.module.css'

export const revalidate = 86400

const PATH = '/faq'
const CRUMBS = [
  { name: 'Главная', href: '/' },
  { name: 'FAQ', href: PATH },
]

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    seo: null,
    path: PATH,
    title: 'Вопросы о курсах и записи — [Школа] в Краснодаре',
    description: 'Как записаться, как проходит пробное занятие, оплата, пропуски, онлайн-формат, договор, отчёты родителям. Ответы о курсах в Краснодаре.',
  })
}

export default async function FaqPage() {
  const [settings, faq, courses] = await Promise.all([getSettings(), getFaqPageItems(), getAllCourses()])
  const groups: FaqGroup[] = FAQ_CATEGORIES.map((cat) => ({
    key: cat.value,
    title: cat.label,
    items: faq
      .filter((f) => (f.category ?? 'other') === cat.value)
      .map((f) => ({ id: f.id, question: f.question, answer: lexicalToText(f.answer).split(/\n+/).filter(Boolean) })),
  })).filter((g) => g.items.length > 0)

  return (
    <div className={c.tightPage}>
      <JsonLd data={faqJsonLd(faq)} />
      <section className={c.hero} aria-labelledby="h1">
        <div className={u.container}>
          <Breadcrumbs items={CRUMBS} />
          <h1 id="h1">Вопросы и ответы о курсах в Краснодаре</h1>
          <div className={c.intro}>
            <p>Ответы на частые вопросы о записи, оплате, занятиях и онлайн-формате. Если не нашли нужный, позвоните или оставьте заявку.</p>
          </div>
        </div>
      </section>
      <section className={`${u.section} ${u.sectionAlt}`} id="questions" aria-label="Вопросы и ответы">
        <div className={u.container}>
          {groups.length === 0 ? <p>Вопросы скоро появятся.</p> : (
            <WithHelp settings={settings}>
              <FaqExplorer groups={groups} />
            </WithHelp>
          )}
        </div>
      </section>
      <Apply settings={settings} courses={courses} />
    </div>
  )
}
