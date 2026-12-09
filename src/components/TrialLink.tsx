'use client'

import type { ReactNode } from 'react'
import { COURSE_EVENT } from './ApplyForm'

/** Кнопка «Пробное занятие»: прокручивает к форме и предвыбирает курс без перезагрузки; без JS работает как ссылка. */
export function TrialLink({ courseKey, className, children }: { courseKey: string; className?: string; children: ReactNode }) {
  const href = `/?course=${courseKey}#apply`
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
