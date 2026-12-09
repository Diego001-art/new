import { randomBytes } from 'crypto'
import path from 'node:path'
import { PHOTOS, COURSE_PHOTO } from './seed-photos'
import { getPayload } from 'payload'
import config from '../payload.config'
import { blocksToLexical, textToLexical } from '../lib/lexical'
import { HOME } from '../components/home/content'
import { COURSE_CONTENT, SUBJECT_CONTENT } from './seed-content'
import { GLOBAL_FAQ } from './seed-faq'
import { POSTS } from './seed-posts'

const ctx = { seed: true, disableRevalidate: true }

async function main() {
  const payload = await getPayload({ config })

  // Админ
  const email = 'admin@example.local'
  const exists = await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1 })
  if (exists.totalDocs === 0) {
    const generated = !process.env.SEED_ADMIN_PASSWORD
    const password = process.env.SEED_ADMIN_PASSWORD || randomBytes(12).toString('base64url')
    await payload.create({ collection: 'users', data: { email, password, name: 'Администратор', role: 'admin' }, context: ctx })
    console.log(`[seed] admin: ${email} / ${generated ? password + '  (сгенерирован)' : '(пароль из SEED_ADMIN_PASSWORD)'}`)
  } else {
    console.log('[seed] admin уже существует')
  }

  // Фото: оптимизированные WebP из src/assets/photos загружаются в Media (идемпотентно по имени файла)
  const photoIds: Record<string, number | string> = {}
  for (const ph of PHOTOS) {
    const filename = `${ph.key}.webp`
    const ex = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1 })
    if (ex.docs[0]) {
      photoIds[ph.key] = ex.docs[0].id
      continue
    }
    const created = await payload.create({
      collection: 'media',
      data: { alt: ph.alt, kind: 'photo' },
      filePath: path.resolve(process.cwd(), 'src/assets/photos', filename),
      context: ctx,
    })
    photoIds[ph.key] = created.id
  }

  // Предметы
  const subjectDefs = [
    { title: 'Математика', slug: 'matematika', order: 1 },
    { title: 'Русский язык', slug: 'russkij-yazyk', order: 2 },
  ]
  const subjects: Record<string, number | string> = {}
  const rows = (a: string[]) => a.map((text) => ({ text }))
  for (const sd of subjectDefs) {
    const c = SUBJECT_CONTENT[sd.slug]
    const data = {
      ...sd,
      h1: c.h1,
      shortDescription: c.intro.split(/(?<=\.)\s/)[0],
      intro: textToLexical([c.intro]),
      howItWorks: rows(c.howItWorks),
      benefits: rows(c.benefits),
      seo: { title: c.seoTitle, description: c.seoDescription },
      _status: 'published',
    } as never
    const f = await payload.find({ collection: 'subjects', where: { slug: { equals: sd.slug } }, limit: 1, draft: true })
    if (f.docs[0]) {
      subjects[sd.slug] = f.docs[0].id
      await payload.update({ collection: 'subjects', id: f.docs[0].id, data, context: ctx })
    } else {
      subjects[sd.slug] = (await payload.create({ collection: 'subjects', data, context: ctx })).id
    }
  }

  // Учителя-заглушки (черновики, isPublished=false: фото/биография/стаж неизвестны)
  const teacherIds: (number | string)[] = []
  for (let i = 1; i <= 3; i++) {
    const slug = `uchitel-${i}`
    const f = await payload.find({ collection: 'teachers', where: { slug: { equals: slug } }, limit: 1, draft: true })
    const subj = i === 3 ? subjects['russkij-yazyk'] : subjects['matematika']
    const education = [{ institution: '[Вуз, год]' }]
    if (f.docs[0] && !f.docs[0].education?.length) {
      await payload.update({ collection: 'teachers', id: f.docs[0].id, draft: true, data: { education } as never, context: ctx })
    }
    teacherIds.push(
      f.docs[0]
        ? f.docs[0].id
        : (
            await payload.create({
              collection: 'teachers',
              draft: true,
              data: { fullName: '[Имя Фамилия]', slug, subjects: [subj] as never, education, isPublished: false, _status: 'draft' } as never,
              context: ctx,
            })
          ).id,
    )
  }

  // Курсы (черновики: цены/длительность неизвестны, isPlaceholder=true)
  type L = { level: string; label: string; kind: 'class' | 'exam' }
  const math: L[] = [
    { level: '5-9-klass', label: '5–9 класс', kind: 'class' },
    { level: 'oge', label: 'ОГЭ', kind: 'exam' },
    { level: 'ege-profil', label: 'ЕГЭ (профильный уровень)', kind: 'exam' },
  ]
  const rus: L[] = [
    { level: '5-9-klass', label: '5–9 класс', kind: 'class' },
    { level: 'oge', label: 'ОГЭ', kind: 'exam' },
    { level: 'ege', label: 'ЕГЭ', kind: 'exam' },
  ]
  const groups: [string, string, L[], (number | string)[]][] = [
    ['matematika', 'Математика', math, teacherIds.slice(0, 2)],
    ['russkij-yazyk', 'Русский язык', rus, teacherIds.slice(2)],
  ]
  // слоты расписания ссылаются на курсы: убираем до пересоздания курсов
  await payload.delete({ collection: 'schedule', where: { isPlaceholder: { equals: true } }, context: ctx })
  let order = 0
  const courseIds: Record<string, number | string> = {}
  const courseTeachers: Record<string, (number | string)[]> = {}
  for (const [subjSlug, subjTitle, levels, tIds] of groups) {
    for (const l of levels) {
      order++
      const f = await payload.find({
        collection: 'courses',
        where: { and: [{ subject: { equals: subjects[subjSlug] } }, { slug: { equals: l.level } }] },
        limit: 1,
        draft: true,
      })
      // Опубликованный курс (уже правился редактором) не трогаем; черновик-заглушку пересоздаём с актуальными текстами
      if (f.docs[0]) {
        if (f.docs[0]._status === 'published') {
          courseIds[`${subjSlug}/${l.level}`] = f.docs[0].id
          courseTeachers[`${subjSlug}/${l.level}`] = tIds
          continue
        }
        await payload.delete({ collection: 'courses', id: f.docs[0].id, context: ctx })
      }
      const key = `${subjSlug}/${l.level}`
      courseTeachers[key] = tIds
      const c = COURSE_CONTENT[key]
      const created = await payload.create({
        collection: 'courses',
        draft: true,
        data: {
          title: `${subjTitle} ${l.label}`,
          slug: l.level,
          subject: subjects[subjSlug],
          level: l.level,
          levelKind: l.kind,
          teachers: tIds,
          image: photoIds[COURSE_PHOTO[key]],
          isPlaceholder: true,
          priceUnit: 'lesson',
          order,
          h1: c.h1,
          shortDescription: HOME.courseDesc[key],
          description: textToLexical([c.intro]),
          audience: rows(c.audience),
          programme: c.programme.map((title) => ({ title })),
          formatInfo: rows(c.formatInfo),
          steps: rows(c.steps),
          seo: { title: c.seoTitle, description: c.seoDescription },
          _status: 'draft',
        } as never,
        context: ctx,
      })
      courseIds[key] = created.id
    }
  }

  // Расписание-заглушки: время/день/места неизвестны, isPlaceholder=true (в prod не показываются, в dev время выводится как [время])
  const slotDefs: [string, number, string, 'office' | 'online'][] = [
    ['matematika/5-9-klass', 0, 'mon', 'office'],
    ['matematika/oge', 0, 'wed', 'office'],
    ['matematika/ege-profil', 0, 'fri', 'online'],
    ['matematika/5-9-klass', 1, 'tue', 'online'],
    ['matematika/oge', 1, 'sat', 'office'],
    ['russkij-yazyk/5-9-klass', 0, 'tue', 'office'],
    ['russkij-yazyk/oge', 0, 'thu', 'office'],
    ['russkij-yazyk/ege', 0, 'sat', 'online'],
  ]
  for (const [key, ti, day, place] of slotDefs) {
    const teacher = courseTeachers[key]?.[ti]
    if (!teacher) continue
    await payload.create({
      collection: 'schedule',
      data: {
        course: courseIds[key],
        teacher,
        dayOfWeek: day,
        timeStart: '10:00',
        timeEnd: '11:00',
        place,
        ...(place === 'office' && { room: '[Кабинет]' }),
        seatsFree: 0,
        isActive: true,
        isPlaceholder: true,
      } as never,
      context: ctx,
    })
  }

  // FAQ предметов и курсов: привязка через scope + subjects/courses. Seed-вопросы пересоздаются целиком (идемпотентно).
  const seedFaq = [
    ...Object.entries(SUBJECT_CONTENT).flatMap(([slug, c]) =>
      c.faq.map((q, i) => ({ q, order: i + 1, scope: 'subject' as const, link: { subjects: [subjects[slug]] } })),
    ),
    ...Object.entries(COURSE_CONTENT).flatMap(([key, c]) =>
      c.faq.map((q, i) => ({ q, order: i + 1, scope: 'course' as const, link: { courses: [courseIds[key]] } })),
    ),
  ]
  await payload.delete({
    collection: 'faq',
    where: { and: [{ scope: { in: ['subject', 'course'] } }, { question: { in: seedFaq.map((x) => x.q.question) } }] },
    context: ctx,
  })
  for (const x of seedFaq) {
    await payload.create({
      collection: 'faq',
      data: { question: x.q.question, answer: textToLexical([x.q.answer]), scope: x.scope, ...x.link, showOnFaqPage: false, order: x.order } as never,
      context: ctx,
    })
  }

  // Общие вопросы из content/faq.md (scope=global, показываются на /faq); пересоздаются целиком
  await payload.delete({
    collection: 'faq',
    where: { and: [{ scope: { equals: 'global' } }, { question: { in: GLOBAL_FAQ.map((x) => x.question) } }] },
    context: ctx,
  })
  for (const [i, x] of GLOBAL_FAQ.entries()) {
    await payload.create({
      collection: 'faq',
      data: { question: x.question, answer: textToLexical([x.answer]), scope: 'global', category: x.category, showOnFaqPage: true, order: i + 1 } as never,
      context: ctx,
    })
  }

  // Статьи блога: черновики с автором-заглушкой (в prod скрыты, в dev видны)
  for (const ps of POSTS) {
    const data = {
      title: ps.title,
      slug: ps.slug,
      excerpt: ps.excerpt,
      category: ps.category,
      author: teacherIds[0],
      cover: photoIds[ps.cover],
      content: blocksToLexical(ps.blocks),
      relatedCourses: ps.courses.map((k) => courseIds[k]),
      relatedSubjects: ps.subjects.map((k) => subjects[k]),
      publishedAt: new Date().toISOString(),
      _status: 'draft',
    } as never
    const f = await payload.find({ collection: 'posts', where: { slug: { equals: ps.slug } }, limit: 1, draft: true })
    if (f.docs[0]) await payload.update({ collection: 'posts', id: f.docs[0].id, draft: true, data, context: ctx })
    else await payload.create({ collection: 'posts', draft: true, data, context: ctx })
  }

  // SiteSettings: только заглушки
  await payload.updateGlobal({
    slug: 'site-settings',
    context: ctx,
    data: {
      name: '[Название школы]',
      legalName: '[Юридическое лицо]',
      legal: { inn: '[ИНН]', ogrn: '[ОГРН]' },
      address: { street: '[Улица, дом]', city: 'Краснодар', district: '[Район]', postalCode: '[Индекс]' },
      phone: '[Телефон]',
      email: '[Email]',
      yandexMapUrl: '',
      yandexMapsUrl: '',
      twoGisUrl: '',
      stats: [],
      heroImage: photoIds['hero-class'],
      aboutImage: photoIds['about-room'],
    } as never,
  })
  await payload.updateGlobal({
    slug: 'seo-defaults',
    context: ctx,
    data: { titleTemplate: '%s | [Название школы]', siteName: '[Название школы]', locale: 'ru_RU' },
  })
  await payload.updateGlobal({
    slug: 'pricing-page',
    context: ctx,
    data: {
      included: [{ text: '[Что входит в стоимость]' }, { text: '[Материалы и пособия: входят или нет]' }],
      howToPay: [{ text: '[Условие оплаты]' }, { text: '[Способы оплаты]' }],
      discounts: [],
    } as never,
  })
  await payload.updateGlobal({ slug: 'navigation', context: ctx, data: { ctaLabel: 'Записаться' } })

  // Только для статического экспорта/превью: публикуем все черновики (SEED_PUBLISH_ALL=1)
  if (process.env.SEED_PUBLISH_ALL === '1') {
    for (const collection of ['courses', 'posts', 'teachers'] as const) {
      const all = await payload.find({ collection, draft: true, limit: 1000, pagination: false, depth: 0 })
      for (const doc of all.docs) {
        // через адаптер БД: у заглушек нет цен/длительности и валидация публикации их не пропустит
        await payload.db.updateOne({
          collection,
          id: doc.id,
          data: { _status: 'published', ...(collection === 'teachers' && { isPublished: true }) } as never,
          returning: false,
        })
      }
      console.log(`[seed] опубликовано ${collection}: ${all.docs.length}`)
    }
  }

  console.log('[seed] готово')
  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
