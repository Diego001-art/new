import type { MetadataRoute } from 'next'
import { NOINDEX_SITE, SITE_URL } from '../lib/constants'

const DISALLOW = ['/admin', '/api', '/spasibo']
const CLEAN_PARAM = 'utm_source&utm_medium&utm_campaign&utm_content&utm_term'

export default function robots(): MetadataRoute.Robots {
  // стейджинг: закрываем всё
  if (NOINDEX_SITE && process.env.EXPORT_STATIC !== '1') return { rules: { userAgent: '*', disallow: '/' } }
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: DISALLOW },
      // у Яндекса отдельная группа: правила дублируются, добавляется Clean-param для utm
      { userAgent: 'Yandex', allow: '/', disallow: DISALLOW, other: { 'Clean-param': CLEAN_PARAM } },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
