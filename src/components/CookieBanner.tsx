'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { CONSENT_EVENT, CONSENT_KEY, CONSENT_OPEN_EVENT, readConsent } from '../lib/consent'
import s from './cookie.module.css'
import u from './ui.module.css'


const HIDE_IF_CHOSEN = `try{var c=localStorage.getItem(${JSON.stringify(CONSENT_KEY)});if(c==='all'||c==='necessary')document.documentElement.setAttribute('data-consent','1')}catch(e){}`

export function CookieBanner() {
  // Баннер есть уже в серверном HTML (иначе он появляется только после гидрации и становится поздним LCP);
  // тем, кто уже выбрал, его прячет inline-скрипт ниже до первой отрисовки, а эффект закрывает после гидрации.
  const [open, setOpen] = useState(true)

  useEffect(() => {
    if (readConsent()) setOpen(false)
    // ссылка «Изменить выбор» на странице политики cookie
    const reopen = () => {
      document.documentElement.removeAttribute('data-consent')
      setOpen(true)
    }
    window.addEventListener(CONSENT_OPEN_EVENT, reopen)
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, reopen)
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
      localStorage.setItem(CONSENT_KEY, value)
    } catch {}
    window.dispatchEvent(new Event(CONSENT_EVENT))
    setOpen(false)
  }

  if (!open) return null
  return (
    <div className={s.cookie} role="region" aria-label="Использование cookie">
      <script dangerouslySetInnerHTML={{ __html: HIDE_IF_CHOSEN }} />
      <p>
        Мы используем необходимые cookie, а с вашего согласия ещё и Яндекс Метрику для статистики посещений. Подробнее в{' '}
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
