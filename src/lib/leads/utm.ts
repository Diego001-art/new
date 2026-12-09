export const UTM_COOKIE = 'lead_utm'
export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'yclid'] as const
export type UtmData = Partial<Record<(typeof UTM_KEYS)[number] | 'referrer', string>>

/** Выбирает UTM-метки и yclid из query; пустой объект, если меток нет. */
export function pickUtm(params: URLSearchParams): UtmData {
  const out: UtmData = {}
  for (const k of UTM_KEYS) {
    const v = params.get(k)?.trim()
    if (v) out[k] = v.slice(0, 200)
  }
  return out
}

export function parseUtmCookie(raw?: string | null): UtmData {
  if (!raw) return {}
  try {
    const data = JSON.parse(decodeURIComponent(raw)) as Record<string, unknown>
    const out: UtmData = {}
    for (const k of [...UTM_KEYS, 'referrer'] as const) {
      const v = data[k]
      if (typeof v === 'string' && v) out[k] = v.slice(0, 200)
    }
    return out
  } catch {
    return {}
  }
}
