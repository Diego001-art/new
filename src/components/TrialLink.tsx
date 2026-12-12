'use client'

import type { ReactNode } from 'react'
import { COURSE_EVENT } from './ApplyForm'

/**
 * Кнопка «Пробное занятие»: ведёт к блоку записи (#apply) на текущей странице.
 * Если на странице есть форма, дополнительно предвыбирает курс без перезагрузки (с JS).
 */
export function TrialLink({ courseKey, path = '/', className, children }: { courseKey: string; path?: string; className?: string; children: ReactNode }) {
  const href = `${path}#apply`
  return (
    <a
      className={className}
      href={href}
      onClick={(e) => {
        const target = document.getElementById('apply')
        if (!target) return
        e.preventDefault()
        window.history.replaceState(null, '', href)
        window.dispatchEvent(new CustomEvent(COURSE_EVENT, { detail: courseKey }))
        target.scrollIntoView({ behavior: 'smooth' })
      }}
    >
      {children}
    </a>
  )
}
