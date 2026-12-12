'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { ApplyLink } from './ApplyLink'
import s from './header.module.css'
import u from './ui.module.css'

export function MobileMenu({ items }: { items: { label: string; href: string }[] }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])
  const close = () => setOpen(false)
  return (
    <div className={s.menuM}>
      <button
        type="button"
        className={s.menuBtn}
        aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X size={24} strokeWidth={1.75} aria-hidden="true" /> : <Menu size={24} strokeWidth={1.75} aria-hidden="true" />}
      </button>
      {open && (
        <nav id="mobile-menu" className={s.menuPanel} aria-label="Мобильное меню">
          {items.map((n) => (
            <Link key={n.href} href={n.href} onClick={close}>
              {n.label}
            </Link>
          ))}
          <ApplyLink className={`${u.btn} ${u.primary}`} onClick={close}>
            Записаться
          </ApplyLink>
        </nav>
      )}
    </div>
  )
}
