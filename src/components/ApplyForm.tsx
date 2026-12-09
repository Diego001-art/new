'use client'

import Link from 'next/link'
import { useEffect, useId, useState, useTransition } from 'react'
import { MessageCircle, Send } from 'lucide-react'
import { submitLead } from '../app/(site)/actions'
import s from './apply.module.css'
import u from './ui.module.css'

export const COURSE_EVENT = 'apply:course'

type Errors = Partial<Record<'name' | 'phone' | 'consent', string>>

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

type Props = {
  courses: { key: string; title: string }[]
  whatsappHref: string | null
  telegramHref: string | null
  /** Ключ курса (predmet/uroven), выбранный при первой отрисовке */
  preselect?: string
}

export function ApplyForm({ courses, whatsappHref, telegramHref, preselect }: Props) {
  const id = useId()
  const [phone, setPhone] = useState('')
  const [course, setCourse] = useState(() => courses.find((c) => c.key === preselect)?.title ?? '')
  const [errors, setErrors] = useState<Errors>({})
  const [done, setDone] = useState(false)
  const [serverError, setServerError] = useState('')
  const [pending, startTransition] = useTransition()

  // Предвыбор курса: ?course=predmet/uroven при загрузке и событие от кнопок «Пробное занятие» без перезагрузки
  useEffect(() => {
    const pick = (key: string | null) => {
      const found = courses.find((c) => c.key === key)
      if (found) setCourse(found.title)
    }
    pick(new URLSearchParams(window.location.search).get('course'))
    const onPick = (e: Event) => pick((e as CustomEvent<string>).detail)
    window.addEventListener(COURSE_EVENT, onPick)
    return () => window.removeEventListener(COURSE_EVENT, onPick)
  }, [courses])

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const next: Errors = {}
    if (String(fd.get('name') ?? '').trim().length < 2) next.name = 'Укажите имя'
    if (maskPhone(phone).digits.length !== 10) next.phone = 'Введите номер полностью: +7 (XXX) XXX-XX-XX'
    if (!fd.get('consent')) next.consent = 'Нужно согласие на обработку персональных данных'
    setErrors(next)
    setServerError('')
    if (Object.keys(next).length) {
      const first = form.querySelector<HTMLElement>('[aria-invalid="true"]')
      first?.focus()
      return
    }
    // honeypot: боты заполняют скрытое поле; им показываем «успех», но не отправляем
    if (fd.get('website')) {
      setDone(true)
      return
    }
    fd.set('phone', '+7' + maskPhone(phone).digits)
    startTransition(async () => {
      // TODO: обработать результат реальной отправки (следующая задача)
      const res = await submitLead(fd)
      if (res.ok) setDone(true)
      else setServerError(res.error)
    })
  }

  if (done) {
    return (
      <div className={s.form} role="status">
        <h3>Спасибо, заявка принята</h3>
        <p>Администратор перезвонит в рабочее время и подберёт группу.</p>
      </div>
    )
  }

  const f = (n: string) => `${id}-${n}`
  return (
    <form className={s.form} onSubmit={onSubmit} noValidate>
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
          aria-describedby={errors.name ? f('name-e') : undefined}
          required
        />
        {errors.name && (
          <p className={s.error} id={f('name-e')}>
            {errors.name}
          </p>
        )}
      </div>
      <div className={s.field}>
        <label htmlFor={f('phone')}>Телефон</label>
        <input
          id={f('phone')}
          name="phone-view"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder="+7 (___) ___-__-__"
          value={phone}
          onChange={(e) => setPhone(maskPhone(e.target.value).text)}
          aria-invalid={!!errors.phone}
          aria-describedby={errors.phone ? f('phone-e') : undefined}
          required
        />
        {errors.phone && (
          <p className={s.error} id={f('phone-e')}>
            {errors.phone}
          </p>
        )}
      </div>
      <div className={s.field}>
        <label htmlFor={f('course')}>Курс</label>
        <select id={f('course')} name="course" value={course} onChange={(e) => setCourse(e.target.value)}>
          <option value="">Пока не знаю, нужна консультация</option>
          {courses.map((c) => (
            <option key={c.key} value={c.title}>
              {c.title}
            </option>
          ))}
        </select>
      </div>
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
            aria-describedby={errors.consent ? f('consent-e') : undefined}
            required
          />
          <span>
            Я даю согласие на обработку персональных данных в соответствии с{' '}
            <Link href="/politika-konfidencialnosti">Политикой конфиденциальности</Link> (152-ФЗ)
          </span>
        </label>
        {errors.consent && (
          <p className={s.error} id={f('consent-e')}>
            {errors.consent}
          </p>
        )}
      </div>
      {serverError && (
        <p className={s.error} role="alert">
          {serverError}
        </p>
      )}
      <button className={`${u.btn} ${u.primary} ${u.block}`} type="submit" disabled={pending}>
        {pending ? 'Отправляем…' : 'Записаться на пробное'}
      </button>
      {(whatsappHref || telegramHref) && (
        <div className={s.msgr}>
          {whatsappHref && (
            <a className={`${u.btn} ${u.outline}`} href={whatsappHref} rel="noopener">
              <MessageCircle size={20} strokeWidth={1.75} aria-hidden="true" />
              Написать в WhatsApp
            </a>
          )}
          {telegramHref && (
            <a className={`${u.btn} ${u.outline}`} href={telegramHref} rel="noopener">
              <Send size={20} strokeWidth={1.75} aria-hidden="true" />
              Написать в Telegram
            </a>
          )}
        </div>
      )}
    </form>
  )
}
