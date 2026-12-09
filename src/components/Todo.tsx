import type { ReactNode } from 'react'

/** Выводит текст как есть, оборачивая заглушки вида [Телефон] в .todo. */
export function Todo({ text }: { text?: string | null }): ReactNode {
  if (!text) return null
  const parts = text.split(/(\[[^\]]+\])/g)
  return parts.map((p, i) =>
    /^\[[^\]]+\]$/.test(p) ? (
      <span key={i} className="todo">
        {p}
      </span>
    ) : (
      p
    ),
  )
}
