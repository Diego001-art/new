import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Subjects } from './collections/Subjects'
import { Courses } from './collections/Courses'
import { Teachers } from './collections/Teachers'
import { Schedule } from './collections/Schedule'
import { Reviews } from './collections/Reviews'
import { Posts } from './collections/Posts'
import { FAQ } from './collections/FAQ'
import { Leads } from './collections/Leads'
import { SiteSettings } from './globals/SiteSettings'
import { Navigation } from './globals/Navigation'
import { PricingPage } from './globals/PricingPage'
import { SeoDefaults } from './globals/SeoDefaults'
import { isAdmin } from './access'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const uri = process.env.DATABASE_URI || 'file:./dev.db'
const isPostgres = /^postgres(ql)?:\/\//.test(uri)

const invalidateRedirects = () => {
  import('next/cache').then((m) => m.revalidateTag('redirects', 'max')).catch(() => {})
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname), importMapFile: path.resolve(dirname, 'app/(payload)/admin/importMap.ts') },
    meta: { titleSuffix: ' — Админка школы', robots: 'noindex, nofollow' },
  },
  routes: { admin: '/admin', api: '/api' },
  collections: [Subjects, Courses, Teachers, Schedule, Reviews, Posts, FAQ, Leads, Media, Users],
  globals: [SiteSettings, Navigation, SeoDefaults, PricingPage],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: isPostgres
    ? postgresAdapter({ pool: { connectionString: uri }, push: process.env.NODE_ENV !== 'production' })
    : sqliteAdapter({ client: { url: uri }, push: true }),
  sharp,
  plugins: [
    redirectsPlugin({
      collections: ['subjects', 'courses', 'teachers', 'posts'],
      redirectTypes: ['301', '302'],
      overrides: {
        labels: { singular: 'Редирект', plural: 'Редиректы' },
        admin: { group: 'Система' },
        access: { read: () => true, create: isAdmin, update: isAdmin, delete: isAdmin },
        hooks: {
          afterChange: [
            ({ doc }) => {
              invalidateRedirects()
              return doc
            },
          ],
          afterDelete: [
            ({ doc }) => {
              invalidateRedirects()
              return doc
            },
          ],
        },
      },
    }),
  ],
})
