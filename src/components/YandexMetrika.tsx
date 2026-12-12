'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { setCounterId, trackGoal } from '../lib/metrika'
import { CONSENT_EVENT, readConsent } from '../lib/consent'

/**
 * Яндекс Метрика. Грузится только после согласия на аналитику («Принять» в cookie-баннере).
 * Цели: lead_submit вызывает форма (trackGoal); click_phone / click_whatsapp / click_telegram / click_max ловит
 * один делегированный обработчик по атрибуту data-goal на ссылках.
 */
export function YandexMetrika({ id }: { id?: string | null }) {
  const counter = Number(id)
  const valid = Number.isInteger(counter) && counter > 0
  const [allowed, setAllowed] = useState(false)
  const pathname = usePathname()
  const first = useRef(true)

  useEffect(() => {
    const sync = () => setAllowed(readConsent() === 'all')
    sync()
    window.addEventListener(CONSENT_EVENT, sync)
    return () => window.removeEventListener(CONSENT_EVENT, sync)
  }, [])

  // загрузка тега после согласия
  useEffect(() => {
    if (!valid || !allowed || window.ym) return
    // стандартный сниппет Метрики
    const w = window as unknown as { ym: { a?: unknown[]; l?: number } & ((...a: unknown[]) => void) }
    w.ym =
      w.ym ||
      Object.assign(
        function (...args: unknown[]) {
          ;(w.ym.a = w.ym.a || []).push(args)
        },
        { l: Date.now() },
      )
    const s = document.createElement('script')
    s.async = true
    s.src = 'https://mc.yandex.ru/metrika/tag.js'
    document.head.appendChild(s)
    window.ym!(counter, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: false })
    setCounterId(counter)
  }, [valid, allowed, counter])

  // просмотры при навигации без перезагрузки (первый хит шлёт init)
  useEffect(() => {
    if (!valid || !allowed) return
    if (first.current) {
      first.current = false
      return
    }
    window.ym?.(counter, 'hit', window.location.href)
  }, [pathname, valid, allowed, counter])

  // один делегированный обработчик целей по data-goal
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.('[data-goal]')
      const goal = el?.getAttribute('data-goal')
      if (goal) trackGoal(goal, { page: window.location.pathname })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  if (!valid || !allowed) return null
  return (
    <noscript>
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`https://mc.yandex.ru/watch/${counter}`} style={{ position: 'absolute', left: '-9999px' }} alt="" />
      </div>
    </noscript>
  )
}
