/** Выбор в cookie-баннере хранится в localStorage: 'all' (аналитика разрешена) или 'necessary'. */
export const CONSENT_KEY = 'cookie-consent'
export const CONSENT_EVENT = 'cookie-consent:change'
export const CONSENT_OPEN_EVENT = 'cookie-consent:open'
export type Consent = 'all' | 'necessary'

export function readConsent(): Consent | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY)
    return v === 'all' || v === 'necessary' ? v : null
  } catch {
    return null
  }
}
