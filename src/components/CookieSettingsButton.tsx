'use client'

import { CONSENT_OPEN_EVENT } from '../lib/consent'
import u from './ui.module.css'

/** Кнопка на странице политики cookie: заново открыть баннер выбора. */
export function CookieSettingsButton() {
  return (
    <button type="button" className={`${u.btn} ${u.outline}`} onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}>
      Изменить выбор cookie
    </button>
  )
}
