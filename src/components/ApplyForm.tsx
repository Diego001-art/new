'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useRef, useState, useTransition } from 'react'
import { MessageCircle, Send } from 'lucide-react'
import { submitLead } from '../app/(site)/actions'
import { makeLeadSchema, fieldErrorsOf, type FieldErrors } from '../lib/leads/validation'
import { trackGoal } from '../lib/metrika'
import s from './apply.module.css'
import u from './ui.module.css'

export const COURSE_EVENT = 'apply:course'

type Errors = FieldErrors

/** Сообщение об ошибке поля; контейнер с aria-live есть всегда, чтобы скринридер озвучил появление текста. */
function FieldError({ id, text }: { id: string; text?: string }) {
  return (
    <div aria-live="polite" id={id}>
      {text && <p className={s.error}>{text}</p>}
    </div>
  )
}

/** Маска +7 (XXX) XXX-XX-XX; возвращает отображаемую строку и 10 цифр. */
export function maskPhone(raw: string): { text: string; digits: string } {
  let d = raw.replace(/\D/g, '')
  if (d.startsWith('7') || d.startsWith('8')) d = d.slice(1)
  d = d.slice(0, 10)
  if (!d) return { text: raw.trim() === '+' ? '+' : '', digits: '' }
  let t = '+7 (' + d.slice(0, 3)
  if (d.length >= 3) t += ')'
  if (d.length > 3) t += ' ' + d.slice(3, 6)
  if (d.length > 6) t += '-' + d.slice(6, 8)
  if (d.length > 8) t += '-' + d.slice(8, 10)
  return { text: t, digits: d }
}

/** Курсы по предметам (optgroup), порядок предметов и курсов сохраняется. */
function groupCourses<T extends { group?: string }>(courses: T[]): { group: string | undefined; items: T[] }[] {
  const out: { group: string | undefined; items: T[] }[] = []
  for (const c of courses) {
    const g = out.find((x) => x.group === c.group)
    if (g) g.items.push(c)
    else out.push({ group: c.group, items: [c] })
  }
  return out
}

type Props = {
  courses: { key: string; title: string; group?: string }[]
  whatsappHref: string | null
  telegramHref: string | null
  /** Ключ курса (predmet/uroven), выбранный при первой отрисовке */
  preselect?: string
  /** Версия и дата редакции документов (SiteSettings), подставляются в текст согласия */
  consentNote?: string
}

export function ApplyForm({ courses, whatsappHref, telegramHref, preselect, consentNote }: Props) {
  const id = useId()
  const pathname = usePathname()
  const openedAt = useRef(0)
  const [phone, setPhone] = useState('')
  const [course, setCourse] = useState(() => courses.find((c) => c.key === preselect)?.key ?? '')
  const [errors, setErrors] = useState<Errors>({})
  const [done, setDone] = useState(false)
  const [serverError, setServerError] = useState('')
  const [pending, startTransition] = useTransition()

  // Предвыбор курса: ?course=predmet/uroven при загрузке и событие от кнопок «Пробное занятие» без перезагрузки
  useEffect(() => {
    const pick = (key: string | null) => {
      const found = courses.find((c) => c.key === key)
      if (found) setCourse(found.key)
    }
    openedAt.current = Date.now()
    pick(new URLSearchParams(window.location.search).get('course'))
    const onPick = (e: Event) => pick((e as CustomEvent<string>).detail)
    window.addEventListener(COURSE_EVENT, onPick)
    return () => window.removeEventListener(COURSE_EVENT, onPick)
  }, [courses])

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const phoneValue = '+7' + maskPhone(phone).digits
    // та же схема, что на сервере
    const check = makeLeadSchema(courses.map((c) => c.key)).safeParse({
      name: String(fd.get('name') ?? ''),
      phone: phoneValue,
      course,
      consent: !!fd.get('consent'),
    })
    const next: Errors = check.success ? {} : fieldErrorsOf(check.error)
    setErrors(next)
    setServerError('')
    if (Object.keys(next).length) {
      // порядок полей в форме; фокус сразу на первое с ошибкой (aria-invalid ещё не перерисован)
      const first = (['name', 'phone', 'course', 'consent'] as const).find((k) => next[k])
      if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    fd.set('phone', phoneValue)
    fd.set('course', course)
    fd.set('page', pathname)
    fd.set('ft', String(Date.now() - openedAt.current))
    startTransition(async () => {
      try {
        const res = await submitLead(fd)
        if (res.ok) {
          trackGoal('lead_submit', { form_id: 'apply', page: pathname })
          setDone(true)
        } else {
          setErrors(res.fieldErrors ?? {})
          const k = (['name', 'phone', 'course', 'consent'] as const).find((x) => res.fieldErrors?.[x])
          if (k) form.querySelector<HTMLElement>(`[name="${k}"]`)?.focus()
          setServerError(res.error ?? (res.fieldErrors ? '' : 'Не удалось отправить заявку. Позвоните нам.'))
        }
      } catch {
        setServerError('Не удалось отправить заявку. Проверьте соединение или позвоните нам.')
      }
    })
  }

  if (done) {
    return (
      <div className={s.form} role="status" data-testid="lead-success">
        <h3>Спасибо, перезвоним в рабочее время</h3>
        <p>Заявка принята. Администратор позвонит, подберёт группу и время пробного занятия.</p>
      </div>
    )
  }

  const f = (n: string) => `${id}-${n}`
  return (
    <form className={s.form} method="post" action="/api/lead" onSubmit={onSubmit} noValidate data-lead-form>
      <h3>Оставьте телефон</h3>
      <div className={s.field}>
        <label htmlFor={f('name')}>Имя</label>
        <input
          id={f('name')}
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Как к вам обращаться"
          aria-invalid={!!errors.name}
          aria-describedby={f('name-e')}
          required
        />
        <FieldError id={f('name-e')} text={errors.name} />
      </div>
      <div className={s.field}>
        <label htmlFor={f('phone')}>Телефон</label>
        <input
          id={f('phone')}
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder="+7 (___) ___-__-__"
          value={phone}
          onChange={(e) => setPhone(maskPhone(e.target.value).text)}
          aria-invalid={!!errors.phone}
          aria-describedby={f('phone-e')}
          required
        />
        <FieldError id={f('phone-e')} text={errors.phone} />
      </div>
      <div className={s.field}>
        <label htmlFor={f('course')}>Курс</label>
        <select id={f('course')} name="course" value={course} onChange={(e) => setCourse(e.target.value)} aria-describedby={f('course-e')}>
          <option value="">Пока не знаю, нужна консультация</option>
          {groupCourses(courses).map(({ group, items }) =>
            group ? (
              <optgroup key={group} label={group}>
                {items.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.title}
                  </option>
                ))}
              </optgroup>
            ) : (
              items.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.title}
                </option>
              ))
            ),
          )}
        </select>
        <FieldError id={f('course-e')} text={errors.course} />
      </div>
      <input type="hidden" name="page" value={pathname} />
      {/* honeypot: скрыто от людей и от скринридеров */}
      <div className={s.hp} aria-hidden="true">
        <label>
          Сайт
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div>
        <label className={s.consent}>
          <input
            type="checkbox"
            name="consent"
            aria-invalid={!!errors.consent}
            aria-describedby={f('consent-e')}
            required
          />
          <span>
            Я даю{' '}
            <Link href="/soglasie-na-obrabotku">согласие на обработку</Link> персональных данных и ознакомился с{' '}
            <Link href="/politika-konfidencialnosti">политикой конфиденциальности</Link> (152-ФЗ){consentNote ? `, ${consentNote}` : ''}
          </span>
        </label>
        <FieldError id={f('consent-e')} text={errors.consent} />
      </div>
      <div aria-live="assertive">{serverError && <p className={s.error}>{serverError}</p>}</div>
      <button className={`${u.btn} ${u.primary} ${u.block}`} type="submit" disabled={pending}>
        {pending ? 'Отправляем…' : 'Записаться на пробное'}
      </button>
      {(whatsappHref || telegramHref) && (
        <div className={s.msgr}>
          {whatsappHref && (
            <a className={`${u.btn} ${u.outline}`} href={whatsappHref} rel="noopener" data-goal="click_whatsapp">
              <MessageCircle size={20} strokeWidth={1.75} aria-hidden="true" />
              Написать в WhatsApp
            </a>
          )}
          {telegramHref && (
            <a className={`${u.btn} ${u.outline}`} href={telegramHref} rel="noopener" data-goal="click_telegram">
              <Send size={20} strokeWidth={1.75} aria-hidden="true" />
              Написать в Telegram
            </a>
          )}
        </div>
      )}
    </form>
  )
}
