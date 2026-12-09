import { randomBytes } from 'crypto'
import { getPayload } from 'payload'
import config from '../payload.config'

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

  // Предметы
  const subjectDefs = [
    { title: 'Математика', slug: 'matematika', order: 1 },
    { title: 'Русский язык', slug: 'russkij-yazyk', order: 2 },
  ]
  const subjects: Record<string, number | string> = {}
  for (const s of subjectDefs) {
    const f = await payload.find({ collection: 'subjects', where: { slug: { equals: s.slug } }, limit: 1, draft: true })
    subjects[s.slug] = f.docs[0]
      ? f.docs[0].id
      : (await payload.create({ collection: 'subjects', data: { ...s, _status: 'published' }, context: ctx })).id
  }

  // Учителя-заглушки (черновики, isPublished=false: фото/биография/стаж неизвестны)
  const teacherIds: (number | string)[] = []
  for (let i = 1; i <= 3; i++) {
    const slug = `uchitel-${i}`
    const f = await payload.find({ collection: 'teachers', where: { slug: { equals: slug } }, limit: 1, draft: true })
    const subj = i === 3 ? subjects['russkij-yazyk'] : subjects['matematika']
    teacherIds.push(
      f.docs[0]
        ? f.docs[0].id
        : (
            await payload.create({
              collection: 'teachers',
              draft: true,
              data: { fullName: '[Имя Фамилия]', slug, subjects: [subj] as never, isPublished: false, _status: 'draft' } as never,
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
  let order = 0
  for (const [subjSlug, subjTitle, levels, tIds] of groups) {
    for (const l of levels) {
      order++
      const f = await payload.find({
        collection: 'courses',
        where: { and: [{ subject: { equals: subjects[subjSlug] } }, { slug: { equals: l.level } }] },
        limit: 1,
        draft: true,
      })
      if (f.docs[0]) continue
      await payload.create({
        collection: 'courses',
        draft: true,
        data: {
          title: `${subjTitle} ${l.label}`,
          slug: l.level,
          subject: subjects[subjSlug],
          level: l.level,
          levelKind: l.kind,
          teachers: tIds,
          isPlaceholder: true,
          order,
          _status: 'draft',
        } as never,
        context: ctx,
      })
    }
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
      stats: [],
    } as never,
  })
  await payload.updateGlobal({
    slug: 'seo-defaults',
    context: ctx,
    data: { titleTemplate: '%s | [Название школы]', siteName: '[Название школы]', locale: 'ru_RU' },
  })
  await payload.updateGlobal({ slug: 'navigation', context: ctx, data: { ctaLabel: 'Записаться' } })

  console.log('[seed] готово')
  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
