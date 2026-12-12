import Link from 'next/link'
import { Star } from 'lucide-react'
import { formatDate } from '../../lib/constants'
import { Todo } from '../Todo'
import r from './reviews.module.css'

export type ReviewView = {
  id: number
  name: string
  role: 'parent' | 'student'
  text: string
  rating: number | null
  isSample?: boolean
  date: string
  course: { title: string; href: string | null } | null
  teacher: { name: string; href: string | null } | null
}

export function Stars({ value }: { value: number }) {
  return (
    <span className={r.stars} role="img" aria-label={`Оценка ${value} из 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={18} strokeWidth={1.75} aria-hidden="true" className={n <= value ? r.on : r.off} />
      ))}
    </span>
  )
}

export function ReviewItem({ v }: { v: ReviewView }) {
  return (
    <article className={r.card}>
      <header className={r.head}>
        <div>
          <strong className={r.name}>
            <Todo text={v.name} />
          </strong>
          <span className={r.role}>{v.role === 'parent' ? 'Родитель' : 'Ученик'}</span>
        </div>
        {v.isSample ? <span className="todo">Образец</span> : v.rating ? <Stars value={v.rating} /> : null}
      </header>
      {v.isSample && <p className={r.sample}>Пример отзыва — замените в админке</p>}
      <blockquote className={r.text}>
        <Todo text={v.text} />
      </blockquote>
      <footer className={r.meta}>
        {v.course && (
          <span>
            Курс:{' '}
            {v.course.href ? <Link href={v.course.href}>{v.course.title}</Link> : v.course.title}
          </span>
        )}
        {v.teacher && (
          <span>
            Учитель:{' '}
            {v.teacher.href ? <Link href={v.teacher.href}>{v.teacher.name}</Link> : <Todo text={v.teacher.name} />}
          </span>
        )}
        <time dateTime={v.date}>{formatDate(v.date)}</time>
      </footer>
    </article>
  )
}
