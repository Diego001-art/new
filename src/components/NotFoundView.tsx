import Link from 'next/link'
import { Phone } from 'lucide-react'
import { getSettings, isTodo, telHref } from '../lib/site'
import { Todo } from './Todo'
import s from './notfound.module.css'
import u from './ui.module.css'

const SECTIONS = [
  { label: 'Предметы и курсы', href: '/predmety', hint: 'Математика, русский язык, ОГЭ и ЕГЭ' },
  { label: 'Учителя', href: '/uchitelya', hint: 'Кто будет вести занятия' },
  { label: 'Цены', href: '/ceny', hint: 'Стоимость и формат оплаты' },
  { label: 'Расписание', href: '/raspisanie', hint: 'Группы и время занятий' },
  { label: 'Контакты', href: '/kontakty', hint: 'Адрес, телефон, как добраться' },
] as const

/** Содержимое 404: заголовок, ссылки по разделам и телефон. noindex ставит Next автоматически. */
export async function NotFoundView() {
  const settings = await getSettings()
  const tel = !isTodo(settings.phone) ? telHref(settings.phone) : null
  return (
    <section className={`${u.section} ${s.wrap}`} aria-labelledby="nf-h">
      <div className={u.container}>
        <p className={u.eyebrow}>Ошибка 404</p>
        <h1 id="nf-h">Страница не найдена</h1>
        <p className={s.lead}>Возможно, адрес изменился или в нём опечатка. Найдите нужное в разделах сайта.</p>
        <nav aria-label="Популярные разделы" className={s.grid}>
          {SECTIONS.map((x) => (
            <Link key={x.href} href={x.href}>
              <strong>{x.label}</strong>
              <span>{x.hint}</span>
            </Link>
          ))}
        </nav>
        <div className={s.actions}>
          <Link className={`${u.btn} ${u.primary}`} href="/">
            На главную
          </Link>
          {tel ? (
            <a className={`${u.btn} ${u.outline}`} href={tel} data-goal="click_phone">
              <Phone size={20} strokeWidth={1.75} aria-hidden="true" />
              {settings.phone}
            </a>
          ) : (
            <span className={s.tel}>
              <Phone size={20} strokeWidth={1.75} aria-hidden="true" />
              <Todo text={settings.phone} />
            </span>
          )}
        </div>
      </div>
    </section>
  )
}
