import Link from 'next/link'
import { Todo } from './Todo'
import s from './header.module.css'

export function Logo({ name, footer }: { name: string; footer?: boolean }) {
  return (
    <Link className={`${s.logo} ${footer ? s.logoFooter : ''}`} href="/" aria-label={`${name}: на главную`}>
      <span className={s.logoMark} aria-hidden="true">
        {(name.startsWith('[') ? 'Ш' : name.replace(/[^\p{L}]/gu, '').charAt(0).toUpperCase()) || 'Ш'}
      </span>
      <span>
        <Todo text={name} />
      </span>
    </Link>
  )
}
