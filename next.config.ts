import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  trailingSlash: false,
  // слэш на конце убирает proxy.ts одним 301 (а не встроенный 308)
  skipTrailingSlashRedirect: true,
  serverExternalPackages: ['sharp', 'libsql', 'nodemailer'],
  experimental: { globalNotFound: true },
}

const config = withPayload(nextConfig)

/**
 * Payload добавляет на все маршруты Critical-CH: Sec-CH-Prefers-Color-Scheme. Chrome из-за него
 * повторяет первый запрос страницы (внутренний 307, ~600 мс к LCP). Подсказка нужна только админке,
 * поэтому на публичном сайте её убираем.
 */
const CH = ['accept-ch', 'critical-ch', 'vary']
const payloadHeaders = config.headers
config.headers = async () => {
  const rules = (await payloadHeaders?.()) ?? []
  const site = rules.map((r) =>
    r.source === '/:path*' ? { ...r, headers: r.headers.filter((h) => !CH.includes(h.key.toLowerCase())) } : r,
  )
  const hint = 'Sec-CH-Prefers-Color-Scheme'
  return [
    ...site,
    { source: '/admin/:path*', headers: [{ key: 'Accept-CH', value: hint }, { key: 'Vary', value: hint }, { key: 'Critical-CH', value: hint }] },
  ]
}

export default config
