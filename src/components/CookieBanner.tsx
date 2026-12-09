'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import s from './cookie.module.css'
import u from './ui.module.css'

const KEY = 'cookie-consent'

export function CookieBanner() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let saved: string | null = null
    try {
      saved = localStorage.getItem(KEY)
    } catch {}
    if (!saved) setOpen(true)
  }, [])

  useEffect(() => {
    if (open) document.body.dataset.cookie = 'open'
    else delete document.body.dataset.cookie
    return () => {
      delete document.body.dataset.cookie
    }
  }, [open])

  const choose = (value: 'all' | 'necessary') => {
    try {
      localStorage.setItem(KEY, value)
    } catch {}
    setOpen(false)
  }

  if (!open) return null
  return (
    <div className={s.cookie} role="region" aria-label="Использование cookie">
      <p>
        Мы используем cookie и сервисы аналитики, чтобы сайт работал корректно. Подробнее в{' '}
        <Link href="/politika-cookie">политике cookie</Link>.
      </p>
      <div className={s.actions}>
        <button className={`${u.btn} ${u.secondary} ${u.sm}`} type="button" onClick={() => choose('all')}>
          Принять
        </button>
        <button className={`${u.btn} ${u.outline} ${u.sm}`} type="button" onClick={() => choose('necessary')}>
          Только необходимые
        </button>
      </div>
    </div>
  )
}
