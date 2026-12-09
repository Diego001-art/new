/**
 * Печатает в файл (argv[2]) JSON-список маршрутов сайта: постоянные разделы + опубликованные записи Payload.
 * Запускается через tsx оркестратором (index.mjs) с уже подготовленной временной БД.
 */
import { writeFileSync } from 'node:fs'
import { getPayload } from 'payload'
import config from '../../src/payload.config'

const STATIC = ['/', '/predmety', '/uchitelya', '/ceny', '/raspisanie', '/blog', '/otzyvy', '/faq', '/kontakty', '/politika-konfidencialnosti', '/politika-cookie', '/soglasie-na-obrabotku']

async function main() {
  const payload = await getPayload({ config })
  const where = { _status: { equals: 'published' } } as never
  const list = async (collection: 'subjects' | 'courses' | 'teachers' | 'posts') =>
    (await payload.find({ collection, where, limit: 1000, depth: 1, pagination: false })).docs as unknown as {
      slug?: string
      subject?: { slug?: string } | null
    }[]
  const [subjects, courses, teachers, posts] = await Promise.all([list('subjects'), list('courses'), list('teachers'), list('posts')])
  const routes = [
    ...STATIC,
    ...subjects.filter((x) => x.slug).map((x) => `/predmety/${x.slug}`),
    ...courses.filter((x) => x.slug && x.subject?.slug).map((x) => `/predmety/${x.subject!.slug}/${x.slug}`),
    ...teachers.filter((x) => x.slug).map((x) => `/uchitelya/${x.slug}`),
    ...posts.filter((x) => x.slug).map((x) => `/blog/${x.slug}`),
  ]
  writeFileSync(process.argv[2], JSON.stringify(routes, null, 2))
  console.log(`[routes] ${routes.length}`)
  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
