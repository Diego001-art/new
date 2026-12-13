import { randomBytes } from 'crypto'
import path from 'node:path'
import fs from 'node:fs'
import { getPayload, type CollectionSlug, type Payload } from 'payload'
import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import config from '../payload.config'
import { readEntries, readJson, type Entry } from '../lib/cms-files'

/**
 * Seed читает все данные из content/ (файлы правятся админкой /admin на GitHub Pages).
 * Записи с published: false создаются как черновики. SEED_PUBLISH_ALL=1 публикует все черновики (только для локального превью).
 */
const ctx = { seed: true, disableRevalidate: true }
type Id = number | string
type Obj = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

const str = (v: unknown): string | undefined => (typeof v === 'string' && v.trim() !== '' ? v : undefined)
const arr = <T = unknown>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : [])
const rows = (v: unknown, key = 'text') => arr<string>(v).filter(Boolean).map((x) => ({ [key]: x }))
const orUndef = <T,>(v: T | null | undefined) => (v === null || v === '' ? undefined : v)

async function main() {
  const payload = await getPayload({ config })
  const editor = await editorConfigFactory.default({ config: payload.config })
  const md = (markdown: string) => convertMarkdownToLexical({ editorConfig: editor, markdown }) as never
  const fail = (e: Entry | { file: string }, err: unknown) => {
    const detail = (err as { data?: { errors?: { path: string; message: string }[] } }).data?.errors
    throw new Error(`${e.file}: ${(err as Error).message}${detail ? ' ' + detail.map((x) => `${x.path}: ${x.message}`).join('; ') : ''}`)
  }

  // Админ
  const email = 'admin@example.local'
  const exists = await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1 })
  if (exists.totalDocs === 0) {
    const generated = !process.env.SEED_ADMIN_PASSWORD
    const password = process.env.SEED_ADMIN_PASSWORD || randomBytes(12).toString('base64url')
    await payload.create({ collection: 'users', data: { email, password, name: 'Администратор', role: 'admin' }, context: ctx })
    console.log(`[seed] admin: ${email} / ${generated ? password + '  (сгенерирован)' : '(пароль из SEED_ADMIN_PASSWORD)'}`)
  }

  // Фото: файлы из content/media загружаются в Media (alt берётся из content/media-alt.json)
  const altMap = new Map(arr<{ file: string; alt: string }>(readJson<Obj>('media-alt.json').photos).map((p) => [normalize(p.file), p.alt]))
  const mediaCache = new Map<string, Id | undefined>()
  function normalize(p: string) {
    return '/' + p.replace(/^\/+/, '')
  }
  async function media(value: unknown, fallbackAlt: string): Promise<Id | undefined> {
    const p = str(value)
    if (!p) return undefined
    const key = normalize(p)
    if (mediaCache.has(key)) return mediaCache.get(key)
    const abs = path.join(process.cwd(), key)
    if (!fs.existsSync(abs)) {
      console.warn(`[seed] файл картинки не найден: ${key}`)
      mediaCache.set(key, undefined)
      return undefined
    }
    const base = path.basename(key)
    const names = [base, base.replace(/\.[^.]+$/, '.webp')]
    const ex = await payload.find({ collection: 'media', where: { filename: { in: names } }, limit: 1 })
    let id = ex.docs[0]?.id
    if (id === undefined) {
      const alt = (altMap.get(key) ?? fallbackAlt).slice(0, 150).padEnd(3, '.')
      id = (await payload.create({ collection: 'media', data: { alt, kind: 'photo' }, filePath: abs, context: ctx })).id
    }
    mediaCache.set(key, id)
    return id
  }

  const publishAll = process.env.SEED_PUBLISH_ALL === '1'
  const toPublish: { collection: CollectionSlug; id: Id; extra?: Obj }[] = []

  /** Пересоздаёт запись по slug (файл в content/ — единственный источник истины). Черновик + публикация через адаптер БД: у заглушек нет цен/длительности. */
  async function upsert(collection: 'subjects' | 'teachers' | 'courses' | 'posts', e: Entry, where: Obj, data: Obj, extra?: Obj) {
    try {
      const f = await payload.find({ collection, where: where as never, limit: 1, draft: true, depth: 0 })
      if (f.docs[0]) await payload.delete({ collection, id: f.docs[0].id, context: ctx })
      const created = await payload.create({ collection, draft: true, data: { ...data, _status: 'draft' } as never, context: ctx })
      if (e.data.published === true || publishAll) toPublish.push({ collection, id: created.id, extra })
      return created.id
    } catch (err) {
      return fail(e, err)
    }
  }

  // Зависимые записи сначала удаляем целиком: FAQ, расписание и отзывы живут только в файлах
  for (const collection of ['schedule', 'faq', 'reviews'] as const) await payload.delete({ collection, where: { id: { exists: true } }, context: ctx })

  // Предметы
  const subjects = new Map<string, Id>()
  for (const e of readEntries<Obj>('subjects')) {
    const d = e.data
    const id = await upsert('subjects', e, { slug: { equals: e.slug } }, {
      title: d.title,
      slug: e.slug,
      order: d.order ?? 0,
      h1: str(d.h1),
      shortDescription: str(d.shortDescription),
      intro: str(d.intro) ? md(d.intro) : undefined,
      howItWorks: rows(d.howItWorks),
      benefits: rows(d.benefits),
      image: await media(d.image, String(d.title)),
      seo: { title: str(d.seo?.title), description: str(d.seo?.description) },
    })
    subjects.set(e.slug, id as Id)
  }
  const subj = (slug: unknown, e: Entry) => {
    const id = subjects.get(String(slug))
    if (id === undefined) throw new Error(`${e.file}: предмет «${slug}» не найден в content/subjects`)
    return id
  }

  // Учителя (создаём до курсов: курс ссылается на учителей)
  const teachers = new Map<string, Id>()
  for (const e of readEntries<Obj>('teachers')) {
    const d = e.data
    const id = await upsert('teachers', e, { slug: { equals: e.slug } }, {
      fullName: d.fullName,
      slug: e.slug,
      photo: await media(d.photo, String(d.fullName)),
      position: str(d.position),
      subjects: arr(d.subjects).map((s) => subj(s, e)),
      experienceYears: orUndef(d.experienceYears),
      experienceOver: d.experienceOver === true,
      education: arr<Obj>(d.education).map((x) => ({ institution: x.institution, speciality: str(x.speciality), yearTo: orUndef(x.yearTo) })),
      achievements: arr<Obj>(d.achievements).map((x) => ({ text: x.text, year: orUndef(x.year), sourceUrl: str(x.sourceUrl) })),
      socialLinks: arr<Obj>(d.socialLinks),
      quote: str(d.quote),
      bio: e.body ? md(e.body) : undefined,
      isPublished: d.published === true || publishAll,
      seo: { title: str(d.seo?.title), description: str(d.seo?.description) },
    }, { isPublished: true })
    teachers.set(e.slug, id as Id)
  }
  const teacher = (slug: unknown, e: Entry) => {
    const id = teachers.get(String(slug))
    if (id === undefined) throw new Error(`${e.file}: учитель «${slug}» не найден в content/teachers`)
    return id
  }

  // Курсы: имя файла = <предмет>-<уровень>, адрес курса = /predmety/<предмет>/<уровень>
  const courses = new Map<string, Id>()
  for (const e of readEntries<Obj>('courses')) {
    const d = e.data
    const duration = {
      lessonMinutes: orUndef(d.lessonMinutes),
      lessonsPerWeek: orUndef(d.lessonsPerWeek),
      courseMonths: orUndef(d.courseMonths),
    }
    const id = await upsert('courses', e, { and: [{ subject: { equals: subj(d.subject, e) } }, { slug: { equals: d.level } }] }, {
      title: d.title,
      slug: d.level,
      subject: subj(d.subject, e),
      level: d.level,
      levelKind: d.levelKind,
      h1: str(d.h1),
      shortDescription: str(d.shortDescription),
      image: await media(d.image, String(d.title)),
      teachers: arr(d.teachers).map((t) => teacher(t, e)),
      formats: arr(d.formats),
      price: orUndef(d.price),
      priceUnit: d.priceUnit || 'lesson',
      trialAvailable: d.trialAvailable !== false,
      ...(Object.values(duration).some((v) => v != null) && { duration }),
      groupSizeMax: orUndef(d.groupSizeMax),
      result: str(d.result),
      description: e.body ? md(e.body) : undefined,
      audience: rows(d.audience),
      programme: arr<Obj>(d.programme).map((p) => (typeof p === 'string' ? { title: p } : { title: p.title, text: str(p.text) })),
      formatInfo: rows(d.formatInfo),
      steps: rows(d.steps),
      isPlaceholder: d.isPlaceholder === true,
      order: d.order ?? 0,
      seo: { title: str(d.seo?.title), description: str(d.seo?.description) },
    })
    courses.set(e.slug, id as Id)
  }
  const course = (slug: unknown, e: Entry) => {
    const id = courses.get(String(slug))
    if (id === undefined) throw new Error(`${e.file}: курс «${slug}» не найден в content/courses`)
    return id
  }

  // Расписание
  for (const e of readEntries<Obj>('schedule')) {
    const d = e.data
    try {
      await payload.create({
        collection: 'schedule',
        data: {
          course: course(d.course, e),
          teacher: teacher(d.teacher, e),
          dayOfWeek: d.dayOfWeek,
          timeStart: d.timeStart,
          timeEnd: d.timeEnd,
          place: d.place,
          room: str(d.room),
          onlineLink: str(d.onlineLink),
          seatsTotal: orUndef(d.seatsTotal),
          seatsFree: d.seatsFree ?? 0,
          groupLabel: str(d.groupLabel),
          startDate: str(d.startDate),
          isActive: d.isActive !== false,
          isPlaceholder: d.isPlaceholder === true,
        } as never,
        context: ctx,
      })
    } catch (err) {
      fail(e, err)
    }
  }

  // FAQ
  for (const e of readEntries<Obj>('faq')) {
    const d = e.data
    try {
      await payload.create({
        collection: 'faq',
        data: {
          question: d.question,
          answer: md(String(d.answer ?? '')),
          scope: d.scope || 'global',
          subjects: arr(d.subjects).map((s) => subj(s, e)),
          courses: arr(d.courses).map((c) => course(c, e)),
          category: d.category || 'other',
          published: d.published !== false,
          showOnFaqPage: d.showOnFaqPage !== false,
          order: d.order ?? 0,
        } as never,
        context: ctx,
      })
    } catch (err) {
      fail(e, err)
    }
  }

  // Отзывы: published: true -> status published, иначе на модерации
  for (const e of readEntries<Obj>('reviews')) {
    const d = e.data
    try {
      await payload.create({
        collection: 'reviews',
        data: {
          authorName: d.authorName,
          authorRole: d.authorRole,
          course: d.course ? course(d.course, e) : undefined,
          teacher: d.teacher ? teacher(d.teacher, e) : undefined,
          text: d.text,
          rating: d.rating,
          reviewDate: d.reviewDate,
          source: str(d.source),
          sourceUrl: str(d.sourceUrl),
          status: d.published === true || publishAll ? 'published' : 'pending',
          consent: d.consent === true,
          isSample: d.isSample === true,
        } as never,
        context: ctx,
      })
    } catch (err) {
      fail(e, err)
    }
  }

  // Статьи блога
  for (const e of readEntries<Obj>('posts')) {
    const d = e.data
    await upsert('posts', e, { slug: { equals: e.slug } }, {
      title: d.title,
      slug: e.slug,
      excerpt: d.excerpt,
      category: d.category,
      author: d.author ? teacher(d.author, e) : undefined,
      cover: await media(d.cover, String(d.title)),
      content: md(e.body),
      relatedCourses: arr(d.relatedCourses).map((c) => course(c, e)),
      relatedSubjects: arr(d.relatedSubjects).map((s) => subj(s, e)),
      publishedAt: d.publishedAt,
      seo: { title: str(d.seo?.title), description: str(d.seo?.description) },
    })
  }

  // Публикация: через адаптер БД (у заглушек нет цен/длительности, валидация публикации их не пропустит)
  for (const p of toPublish) {
    await payload.db.updateOne({ collection: p.collection, id: p.id, data: { _status: 'published', ...p.extra } as never, returning: false })
  }
  if (toPublish.length) console.log(`[seed] опубликовано: ${toPublish.length}`)

  await globals(payload, media)
  console.log('[seed] готово')
  process.exit(0)
}

async function globals(payload: Payload, media: (v: unknown, alt: string) => Promise<Id | undefined>) {
  const s = readJson<Obj>('settings.json')
  const keep = (o: Obj | undefined) => Object.fromEntries(Object.entries(o ?? {}).filter(([, v]) => v !== '' && v != null))
  await payload.updateGlobal({
    slug: 'site-settings',
    context: ctx,
    data: {
      name: s.name,
      legalName: s.legalName,
      legal: keep(s.legal),
      address: { street: s.address?.street, house: str(s.address?.house), city: s.address?.city || 'Краснодар', ...keep({ district: s.address?.district, postalCode: s.address?.postalCode }) },
      foundedYear: orUndef(s.foundedYear),
      foundedMonth: orUndef(s.foundedMonth),
      phone: s.phone,
      leadFormEnabled: s.leadFormEnabled === true,
      whatsapp: str(s.whatsapp),
      telegram: str(s.telegram),
      maxUrl: str(s.maxUrl),
      email: s.email,
      consentDocDate: str(s.consentDocDate),
      geo: keep(s.geo),
      workHours: arr<Obj>(s.workHours).map((w) => ({ days: arr(w.days), open: w.open, close: w.close })),
      socials: arr(s.socials),
      howToGet: str(s.howToGet),
      nearbyDistricts: str(s.nearbyDistricts),
      yandexMapUrl: s.yandexMapUrl ?? '',
      yandexMapWidgetUrl: str(s.yandexMapWidgetUrl),
      yandexMapsUrl: s.yandexMapsUrl ?? '',
      twoGisUrl: s.twoGisUrl ?? '',
      stats: arr<Obj>(s.stats).map((x) => ({ ...x, isPlaceholder: x.isPlaceholder === true })),
      educationLicense: keep(s.educationLicense),
      heroImage: await media(s.heroImage, 'Фото в первом экране главной'),
      aboutImage: await media(s.aboutImage, 'Фото помещения школы'),
    } as never,
  })
  await payload.updateGlobal({
    slug: 'seo-defaults',
    context: ctx,
    data: { titleTemplate: s.seo?.titleTemplate || '%s', siteName: s.seo?.siteName || s.name, locale: 'ru_RU' },
  })
  const p = readJson<Obj>('pricing.json')
  await payload.updateGlobal({
    slug: 'pricing-page',
    context: ctx,
    data: { included: rows(p.included), howToPay: rows(p.howToPay), discounts: rows(p.discounts) } as never,
  })
  await payload.updateGlobal({ slug: 'navigation', context: ctx, data: { ctaLabel: s.ctaLabel || 'Записаться' } })
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
