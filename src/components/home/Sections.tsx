import Link from 'next/link'
import { Award, Calendar, FileText, MapPin, Users, ArrowRight, Check, ChevronDown, Clock, MessageCircle, Phone } from 'lucide-react'
import type { Course, Faq, Review, SiteSetting, Subject, Teacher } from '../../payload-types'
import { levelShort } from '../../lib/catalog'
import { lexicalToText } from '../../lib/lexical'
import { consentNote, formatHours, isTodo, leadFormOn, telHref, visibleStats, getMessengers } from '../../lib/site'
import { subjectOf } from '../../lib/home-data'
import { Todo } from '../Todo'
import { MessengerButtons } from '../Messengers'
import { Photo } from '../Photo'
import { TrialLink } from '../TrialLink'
import { ApplyForm } from '../ApplyForm'
import { priceUnitLabel } from '../../lib/constants'
import { HOME } from './content'
import s from './home.module.css'
import u from '../ui.module.css'

const ico = { strokeWidth: 1.75, 'aria-hidden': true } as const
const whyIcons = [Users, Calendar, MapPin, FileText]
const stepIcons = [Clock, Check, MessageCircle]

export function Hero({ settings }: { settings: SiteSetting }) {
  return (
    <section className={s.hero} aria-labelledby="h1">
      <div className={`${u.container} ${s.heroGrid}`}>
        <div>
          <p className={u.eyebrow}>{HOME.eyebrow}</p>
          <h1 id="h1">{HOME.h1}</h1>
          <p className={s.lead}>
            <Todo text={HOME.lead} />
          </p>
          <div className={s.heroActions}>
            <Link className={`${u.btn} ${u.primary}`} href="#apply">
              Записаться на пробное
            </Link>
            <Link className={`${u.btn} ${u.outline}`} href="#courses">
              Выбрать курс
            </Link>
          </div>
        </div>
        <div className={s.heroPhoto}>
          <Photo media={settings.heroImage} label="Фото кабинета" ratio="var(--hero-ratio)" sizes="(min-width:1024px) 520px, 100vw" size="hero" priority top />
          {settings.foundedYear ? (
            <div className={s.since}>
              <small>Работаем</small>
              <strong>
                С <span>{settings.foundedYear}</span> года
              </strong>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export function Advantages() {
  return (
    <section className={s.adv} aria-label="Преимущества школы" data-on-navy>
      <div className={u.container}>
        <ul className={s.advList}>
          {HOME.why.map((w, i) => {
            const Icon = whyIcons[i]
            return (
              <li key={w.title} className={s.advItem}>
                <Icon size={32} {...ico} />
                <div>
                  <h3>
                    <Todo text={w.title} />
                  </h3>
                  <p>
                    <Todo text={w.text} />
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export function About({ settings }: { settings: SiteSetting }) {
  const text = HOME.about
    .replace('{Название школы}', settings.name)
  return (
    <section className={u.section} id="about" aria-labelledby="about-h">
      <div className={`${u.container} ${s.aboutGrid}`}>
        <div className={s.aboutText}>
          <p className={u.eyebrow}>О школе</p>
          <h2 id="about-h">{HOME.sections.aboutTitle}</h2>
          <p>
            <Todo text={text} />
          </p>
          <Link className={`${u.btn} ${u.secondary}`} href="/uchitelya">
            Наши учителя <ArrowRight size={20} {...ico} />
          </Link>
        </div>
        <div className={s.aboutPhoto}>
          <Photo media={settings.aboutImage} label="Фото помещения школы" ratio="4/3" sizes="(min-width:1024px) 520px, 100vw" />
        </div>
      </div>
    </section>
  )
}

const levelBadge = (c: Course) =>
  c.levelKind === 'class' ? 'Школьная программа' : c.level === 'oge' ? 'Экзамен 9 класс' : 'Экзамен 11 класс'

export function CourseCard({ course: c, trialPath }: { course: Course; trialPath?: string }) {
  const subj = subjectOf(c)
  const href = subj ? `/predmety/${subj.slug}/${c.slug}` : '/predmety'
  const desc = c.shortDescription || lexicalToText(c.description) || ''
  const priceKnown = !c.isPlaceholder && c.price
  return (
    <article className={s.card}>
      <Link href={href} tabIndex={-1} aria-hidden="true">
        <Photo media={c.image} label="Фото кабинета" ratio="16/10" sizes="(min-width:1024px) 30vw, (min-width:768px) 45vw, 100vw" radius="0" />
      </Link>
      <div className={s.cardBody}>
        <span className={s.level}>{levelBadge(c)}</span>
        <h3>
          <Link href={href}>{c.title}</Link>
        </h3>
        {desc && <p className={s.desc}>{desc.length > 160 ? desc.slice(0, 157) + '…' : desc}</p>}
        <p className={s.price}>
          от {priceKnown ? c.price!.toLocaleString('ru-RU') : <span className="todo">[Цена]</span>} ₽{' '}
          <small>{priceUnitLabel(c.priceUnit)}</small>
        </p>
        <TrialLink courseKey={subj ? `${subj.slug}/${c.slug}` : c.slug} path={trialPath} className={`${u.btn} ${u.outline}`}>
          Пробное занятие
        </TrialLink>
      </div>
    </article>
  )
}

/** Подписи уровней предмета по порядку курсов: «ОГЭ · ЕГЭ». */
function levelLine(courses: Course[]): string {
  const seen: string[] = []
  for (const c of courses) {
    const l = levelShort(c)
    if (!seen.includes(l)) seen.push(l)
  }
  return seen.join(' · ')
}

export function SubjectsGrid({ subjects, courses }: { subjects: Subject[]; courses: Course[] }) {
  if (subjects.length === 0) return null
  return (
    <section className={`${u.section} ${u.sectionAlt}`} id="courses" aria-labelledby="courses-h">
      <div className={u.container}>
        <div className={u.sectionHead}>
          <p className={u.eyebrow}>Предметы</p>
          <h2 id="courses-h">{HOME.sections.coursesTitle}</h2>
          <p>Выберите предмет, затем класс или экзамен. На каждый курс можно записаться на пробное занятие.</p>
        </div>
        <ul className={s.subjectGrid}>
          {subjects.map((subj) => {
            const levels = levelLine(courses.filter((c) => subjectOf(c)?.id === subj.id))
            return (
              <li key={subj.id} className={s.subjectCard}>
                <Photo media={subj.image} label="Фото предмета" ratio="3/2" sizes="(min-width:1200px) 280px, (min-width:768px) 30vw, 100vw" radius="0" />
                <div className={s.subjectBody}>
                  <h3>
                    <Link href={`/predmety/${subj.slug}`}>{subj.title}</Link>
                  </h3>
                  {levels && <p className={s.subjectLevels}>{levels}</p>}
                </div>
              </li>
            )
          })}
          <li className={`${s.subjectCard} ${s.subjectAll}`}>
            <div className={s.subjectBody}>
              <h3>
                <Link href="/ceny">Все курсы и цены</Link>
              </h3>
              <p className={s.subjectLevels}>Таблицы по всем предметам</p>
              <ArrowRight size={28} {...ico} />
            </div>
          </li>
        </ul>
      </div>
    </section>
  )
}

export function Stats({ settings }: { settings: SiteSetting }) {
  const stats = visibleStats(settings)
  if (stats.length === 0) return null
  return (
    <section className={s.stats} aria-label="Школа в цифрах" data-on-navy>
      <div className={u.container}>
        <ul className={s.statsList}>
          {stats.map((st) => (
            <li className={s.stat} key={st.id ?? st.label}>
              <span className={s.num}>{st.value}</span>
              <div className={s.lbl}>{st.label}</div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function TeacherCard({ teacher: t, level = 3 }: { teacher: Teacher; level?: 2 | 3 }) {
  const H = `h${level}` as 'h2' | 'h3'
  const subjects = (t.subjects ?? []).map((x) => (typeof x === 'object' ? x.title : '')).filter(Boolean).join(', ')
  const role = [t.position, subjects].filter(Boolean).join(' · ')
  return (
    <article className={s.teacher}>
      <Photo media={t.photo} label="Фото учителя" ratio="1/1" sizes="(min-width:768px) 30vw, 100vw" radius="0" />
      <div className={s.teacherBody}>
        <H>
          <Link href={`/uchitelya/${t.slug}`}>
            <Todo text={t.fullName} />
          </Link>
        </H>
        {role && <p className={s.role}>{role}</p>}
        <p className={s.exp}>
          <Award size={20} {...ico} />
          {t.experienceYears == null ? (
            <>
              Стаж <span className="todo">[N]</span>
            </>
          ) : (
            `Стаж ${t.experienceYears} ${yearsWord(t.experienceYears)}`
          )}
        </p>
      </div>
    </article>
  )
}

export function Teachers({ teachers }: { teachers: Teacher[] }) {
  if (teachers.length === 0) return null
  return (
    <section className={u.section} id="teachers" aria-labelledby="teachers-h">
      <div className={u.container}>
        <div className={u.sectionHead}>
          <p className={u.eyebrow}>Учителя</p>
          <h2 id="teachers-h">{HOME.sections.teachersTitle}</h2>
        </div>
        <div className={s.teachers}>
          {teachers.map((t) => (
            <TeacherCard key={t.id} teacher={t} />
          ))}
        </div>
        <div className={u.center}>
          <Link className={`${u.btn} ${u.outline}`} href="/uchitelya">
            Все учителя
          </Link>
        </div>
      </div>
    </section>
  )
}

function yearsWord(n: number): string {
  const m10 = n % 10
  const m100 = n % 100
  if (m10 === 1 && m100 !== 11) return 'год'
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'года'
  return 'лет'
}

export function ReviewCard({ review: r }: { review: Review }) {
  const course = r.course && typeof r.course === 'object' ? r.course.title : ''
  const role = r.authorRole === 'parent' ? 'Родитель' : 'Ученик'
  return (
    <figure className={s.review}>
      {r.isSample && <span className="todo" style={{ alignSelf: 'flex-start', fontWeight: 700, fontSize: 13 }}>Образец</span>}
      <blockquote>
        <Todo text={r.text} />
      </blockquote>
      <figcaption>
        <strong>
          <Todo text={r.authorName} />
        </strong>
        {[role, course].filter(Boolean).join(', ')}
        {r.isSample && <small style={{ display: 'block' }}>Пример отзыва — замените в админке</small>}
      </figcaption>
    </figure>
  )
}

export function Reviews({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) return null
  return (
    <section className={`${u.section} ${u.sectionAlt}`} id="reviews" aria-labelledby="reviews-h">
      <div className={u.container}>
        <div className={u.sectionHead}>
          <p className={u.eyebrow}>Отзывы</p>
          <h2 id="reviews-h">{HOME.sections.reviewsTitle}</h2>
        </div>
        <div className={s.reviews}>
          {reviews.map((r) => (
            <ReviewCard key={r.id} review={r} />
          ))}
        </div>
      </div>
    </section>
  )
}

export function Apply({ settings, courses, preselect, alt }: { settings: SiteSetting; courses: Course[]; preselect?: string; alt?: boolean }) {
  const form = leadFormOn(settings)
  const tel = !isTodo(settings.phone) ? telHref(settings.phone) : null
  const messengers = getMessengers(settings)
  const hours = formatHours(settings.workHours)
  return (
    <section className={`${u.section} ${alt ? u.sectionAlt : ''}`} id="apply" aria-labelledby="apply-h">
      <div className={`${u.container} ${s.applyGrid}`}>
        <div>
          <p className={u.eyebrow}>Запись</p>
          <h2 id="apply-h">{HOME.sections.applyTitle}</h2>
          <p className={s.applyLead}>
            {form
              ? 'Оставьте телефон. Администратор перезвонит в рабочее время, подберёт группу и время.'
              : 'Позвоните или напишите — администратор подберёт группу и время.'}
          </p>
          <ul className={s.applyList}>
            {HOME.steps.map((t, i) => {
              const Icon = stepIcons[i]
              return (
                <li key={t}>
                  <Icon size={24} {...ico} />
                  <span>
                    <Todo text={t} />
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
        {form ? (
          <ApplyForm
            preselect={preselect}
            consentNote={consentNote(settings)}
            courses={courses.map((c) => {
              const subj = subjectOf(c)
              return { key: subj ? `${subj.slug}/${c.slug}` : c.slug, title: c.title, group: subj?.title }
            })}
            messengers={messengers}
          />
        ) : (
          <div className={s.contactCard}>
            <p className={s.contactCap}>Запись по телефону</p>
            {tel && (
              <a className={s.contactTel} href={tel} data-goal="click_phone">
                <Phone size={28} {...ico} />
                {settings.phone}
              </a>
            )}
            {messengers.length > 0 && (
              <div className={s.contactBtns}>
                <MessengerButtons items={messengers} prefix="Написать в " />
              </div>
            )}
            {hours.length > 0 && (
              <p className={s.contactHours}>
                <Clock size={20} {...ico} />
                <span>
                  {hours.map((h) => (
                    <span key={h}>{h}</span>
                  ))}
                </span>
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

export function FaqList({ faq, openFirst = true }: { faq: Faq[]; openFirst?: boolean }) {
  return (
    <div className={s.faq}>
      {faq.map((f, i) => (
        <details key={f.id} open={openFirst && i === 0}>
          <summary>
            <Todo text={f.question} />
            <ChevronDown size={24} {...ico} />
          </summary>
          <div className={s.answer}>
            {lexicalToText(f.answer)
              .split(/\n+/)
              .map((t, i) => (
                <p key={i}>
                  <Todo text={t} />
                </p>
              ))}
          </div>
        </details>
      ))}
    </div>
  )
}

/** Карточка «Не нашли ответ?»: на десктопе липкая справа от списка вопросов. */
export function HelpCard({ settings }: { settings: SiteSetting }) {
  const tel = !isTodo(settings.phone) ? telHref(settings.phone) : null
  return (
  <aside className={s.faqHelp} aria-labelledby="help-h">
            <h3 id="help-h">Не нашли ответ?</h3>
            <p>Позвоните или напишите, администратор ответит в рабочее время.</p>
            {tel ? (
              <a className={s.tel} href={tel} data-goal="click_phone">
                <Phone size={24} {...ico} />
                {settings.phone}
              </a>
            ) : (
              <span className={s.tel}>
                <Phone size={24} {...ico} />
                <Todo text={settings.phone} />
              </span>
            )}
            <MessengerButtons items={getMessengers(settings)} />
  </aside>
  )
}

/** Двухколоночная раскладка: контент слева, HelpCard справа. */
export function WithHelp({ settings, children }: { settings: SiteSetting; children: React.ReactNode }) {
  return (
    <div className={s.faqWrap}>
      <div>{children}</div>
      <HelpCard settings={settings} />
    </div>
  )
}

export function FaqBlock({ faq, settings }: { faq: Faq[]; settings: SiteSetting }) {
  if (faq.length === 0) return null
  return (
    <section className={`${u.section} ${u.sectionAlt}`} id="faq" aria-labelledby="faq-h">
      <div className={u.container}>
        <div className={u.sectionHead}>
          <p className={u.eyebrow}>Вопросы</p>
          <h2 id="faq-h">{HOME.sections.faqTitle}</h2>
        </div>
        <div className={s.faqWrap}>
          <div className={s.faq}>
            {faq.map((f, i) => (
              <details key={f.id} open={i === 0}>
                <summary>
                  <Todo text={f.question} />
                  <ChevronDown size={24} {...ico} />
                </summary>
                <div className={s.answer}>
                  {lexicalToText(f.answer)
                    .split(/\n+/)
                    .map((t, i) => (
                      <p key={i}>
                        <Todo text={t} />
                      </p>
                    ))}
                </div>
              </details>
            ))}
            <p>
              <Link href="/faq">Все вопросы и ответы</Link>
            </p>
          </div>
          <HelpCard settings={settings} />
        </div>
      </div>
    </section>
  )
}
