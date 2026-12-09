'use client'

import { useEffect } from 'react'
import { trackGoal } from '../lib/metrika'

/** Цель Метрики при открытии страницы (например /spasibo после формы без JS). */
export function TrackOnMount({ goal }: { goal: string }) {
  useEffect(() => {
    // счётчик может загрузиться чуть позже монтирования: небольшая задержка
    const t = setTimeout(() => trackGoal(goal), 800)
    return () => clearTimeout(t)
  }, [goal])
  return null
}
