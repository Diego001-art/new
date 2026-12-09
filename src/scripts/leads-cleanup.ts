/**
 * Удаление заявок старше срока хранения (SiteSettings.leadsRetentionDays).
 * Запуск: npm run leads:cleanup (по cron раз в сутки). Удаляются заявки с deleteAfter < сейчас,
 * а для старых записей без deleteAfter: createdAt < сейчас − leadsRetentionDays.
 */
import { getPayload } from 'payload'
import config from '../payload.config'

const payload = await getPayload({ config })
const settings = await payload.findGlobal({ slug: 'site-settings' })
const days = settings.leadsRetentionDays ?? 365
const now = new Date()
const cutoff = new Date(now.getTime() - days * 86_400_000)

const res = await payload.delete({
  collection: 'leads',
  overrideAccess: true,
  where: {
    or: [
      { deleteAfter: { less_than: now.toISOString() } },
      { and: [{ deleteAfter: { exists: false } }, { createdAt: { less_than: cutoff.toISOString() } }] },
    ],
  },
})
console.log(`leads:cleanup: срок ${days} дн., удалено заявок: ${res.docs.length}${res.errors.length ? `, ошибок: ${res.errors.length}` : ''}`)
process.exit(res.errors.length ? 1 : 0)
