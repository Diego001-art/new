import type { Metadata } from 'next'
import { SITE_URL } from '../../lib/constants'
import { getSettings, isTodo } from '../../lib/site'
import { getCourses, getFaq, getHomeSubjects, getReviews, getTeachers } from '../../lib/home-data'
import { HOME } from '../../components/home/content'
import { Hero, Advantages, About, SubjectsGrid, Stats, Teachers, Reviews, Apply, FaqBlock } from '../../components/home/Sections'
import { JsonLd } from '../../components/JsonLd'
import { organizationJsonLd } from '../../lib/jsonld'

export async function generateMetadata(): Promise<Metadata> {
  // Строки из content/home.md; заглушки подменяются реальными значениями, когда они заполнены.
  const s = await getSettings()
  const sub = (t: string) =>
    t
      .replace('[Школа]', isTodo(s.name) ? '[Школа]' : s.name)
      .replace('[Адрес]', isTodo(s.address?.street) ? '[Адрес]' : `${s.address.street}`)
  const title = sub(HOME.title)
  const description = sub(HOME.description)
  const url = `${SITE_URL}/`
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', locale: 'ru_RU', url, title, description, siteName: isTodo(s.name) ? undefined : s.name },
  }
}

export default async function HomePage() {
  const [settings, courses, subjects, teachers, reviews, faq] = await Promise.all([
    getSettings(),
    getCourses(),
    getHomeSubjects(),
    getTeachers(),
    getReviews(),
    getFaq(),
  ])
  const jsonLd = organizationJsonLd(settings)
  return (
    <>
      <JsonLd data={jsonLd} />
      <Hero settings={settings} />
      <Advantages />
      <About settings={settings} />
      <SubjectsGrid subjects={subjects} courses={courses} />
      <Stats settings={settings} />
      <Teachers teachers={teachers} />
      <Reviews reviews={reviews} />
      <Apply settings={settings} courses={courses} />
      <FaqBlock faq={faq} settings={settings} />
    </>
  )
}
