import Link from 'next/link'
import { Clock } from 'lucide-react'
import type { Post } from '../../payload-types'
import { formatDate, postCategoryLabel } from '../../lib/constants'
import { Photo } from '../Photo'
import { Todo } from '../Todo'
import b from './blog.module.css'
import { isTodo } from '../../lib/site'

export function PostCard({ post: p, level = 3 }: { post: Post; level?: 2 | 3 }) {
  const H = `h${level}` as 'h2' | 'h3'
  const href = `/blog/${p.slug}`
  const author = p.author && typeof p.author === 'object' ? p.author : null
  return (
    <article className={b.card}>
      <Link href={href} tabIndex={-1} aria-hidden="true" className={b.cover}>
        <Photo media={p.cover} label="Обложка статьи" ratio="16/10" sizes="(min-width:1024px) 30vw, (min-width:768px) 45vw, 100vw" radius="0" />
      </Link>
      <div className={b.body}>
        <span className={b.cat}>{postCategoryLabel(p.category)}</span>
        <H>
          <Link href={href}>{p.title}</Link>
        </H>
        <p className={b.excerpt}>{p.excerpt}</p>
        <p className={b.meta}>
          <time dateTime={p.publishedAt}>{formatDate(p.publishedAt)}</time>
          {p.readingTime ? (
            <span>
              <Clock size={16} strokeWidth={1.75} aria-hidden="true" /> {p.readingTime} мин
            </span>
          ) : null}
        </p>
        {author && !isTodo(author.fullName) && (
          <p className={b.author}>
            Автор: <Todo text={author.fullName} />
          </p>
        )}
      </div>
    </article>
  )
}
