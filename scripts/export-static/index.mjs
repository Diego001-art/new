/**
 * Статический экспорт сайта (превью для GitHub Pages): npm run export:static
 * 1) временная sqlite-БД + seed из content/; 2) next build (NOINDEX) и next start на свободном порту;
 * 3) обход страниц (маршруты из Payload + ссылки); 4) пост-обработка; 5) проверка ссылок. Результат: out-static/
 */
import { spawn, spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkSite } from './check.mjs'
import { pageTarget, transformCss, transformHtml } from './transform.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const OUT = path.join(ROOT, 'out-static')
// CUSTOM_DOMAIN (repository variable vars.CUSTOM_DOMAIN): сайт в корне собственного домена + файл CNAME
const CUSTOM_DOMAIN = (process.env.CUSTOM_DOMAIN || '').trim().replace(/^https?:\/\//, '').replace(/\/+$/, '').toLowerCase()
if (CUSTOM_DOMAIN && !/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(CUSTOM_DOMAIN)) throw new Error(`CUSTOM_DOMAIN is not a valid host name: ${CUSTOM_DOMAIN}`)
const SITE_URL = (CUSTOM_DOMAIN ? `https://${CUSTOM_DOMAIN}` : process.env.EXPORT_SITE_URL || 'https://diego001-art.github.io/new').replace(/\/+$/, '')
const BASE_PATH = new URL(SITE_URL).pathname.replace(/\/+$/, '') + '/' // '/new/'
const t0 = Date.now()
const log = (...a) => console.log('[export]', ...a)

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'export-static-'))
const env = {
  ...process.env,
  DATABASE_URI: `file:${path.join(tmp, 'export.db')}`,
  MEDIA_DIR: path.join(tmp, 'media'),
  PAYLOAD_SECRET: randomBytes(32).toString('hex'), // превью: секрет одноразовый
  SEED_ADMIN_PASSWORD: randomBytes(18).toString('base64url'),
  NEXT_PUBLIC_SITE_URL: SITE_URL,
  ...(CUSTOM_DOMAIN ? {} : { NOINDEX: '1' }), // превью на github.io закрыто от индекса, свой домен открыт
  EXPORT_STATIC: '1', // sitemap.xml и robots.txt отдаются как на проде (иначе при NOINDEX они пустые/закрытые)
  NEXT_TELEMETRY_DISABLED: '1',
}
delete env.NODE_ENV // tsx/seed работают в dev-режиме схемы; next build сам выставит production

const bin = (name) => path.join(ROOT, 'node_modules', '.bin', name)
function run(title, cmd, args, extraEnv = {}) {
  log(title)
  const r = spawnSync(cmd, args, { cwd: ROOT, env: { ...env, ...extraEnv }, stdio: 'inherit' })
  if (r.status !== 0) throw new Error(`${title} failed (exit ${r.status})`)
}
const freePort = () =>
  new Promise((resolve, reject) => {
    const s = net.createServer()
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address()
      s.close(() => resolve(port))
    })
    s.on('error', reject)
  })

let server
const cleanup = () => {
  if (server && !server.killed) {
    try {
      process.kill(-server.pid, 'SIGTERM')
    } catch {}
  }
  fs.rmSync(tmp, { recursive: true, force: true })
}
process.on('exit', cleanup)
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => process.exit(130))

async function waitFor(url, ms = 90_000) {
  const end = Date.now() + ms
  for (;;) {
    try {
      const r = await fetch(url, { redirect: 'manual' })
      if (r.status < 500) return
    } catch {}
    if (Date.now() > end) throw new Error(`server did not start: ${url}`)
    await new Promise((r) => setTimeout(r, 500))
  }
}

async function main() {
  // 1. БД и seed
  run('seed (content/)', bin('tsx'), ['src/scripts/seed.ts'])
  run('routes', bin('tsx'), ['scripts/export-static/routes.ts', path.join(tmp, 'routes.json')])
  const routes = JSON.parse(fs.readFileSync(path.join(tmp, 'routes.json'), 'utf8'))

  // 2. build + start
  run('next build', bin('next'), ['build'])
  const port = await freePort()
  const origin = `http://127.0.0.1:${port}`
  log(`next start on ${origin}`)
  server = spawn(bin('next'), ['start', '-p', String(port), '-H', '127.0.0.1'], {
    cwd: ROOT,
    env: { ...env, PORT: String(port) },
    stdio: ['ignore', 'inherit', 'inherit'],
    detached: true,
  })
  await waitFor(origin + '/')

  // 3. обход
  fs.rmSync(OUT, { recursive: true, force: true })
  fs.mkdirSync(OUT, { recursive: true })
  const ctx = { origin, siteUrl: SITE_URL, links: new Map(), images: new Map(), statics: new Set(), assets: new Set(), ogImages: new Map() }
  const queue = new Map()
  for (const r of routes) {
    const t = pageTarget(r, new URLSearchParams())
    queue.set(t.key, t.fetchUrl)
  }
  const done = new Set()
  const errors = []
  while (queue.size) {
    const [key, url] = queue.entries().next().value
    queue.delete(key)
    if (done.has(key)) continue
    done.add(key)
    const res = await fetch(origin + url, { redirect: 'manual' })
    if (res.status !== 200) {
      errors.push(`page ${url}: HTTP ${res.status}${res.headers.get('location') ? ' -> ' + res.headers.get('location') : ''}`)
      continue
    }
    const html = transformHtml(await res.text(), { dir: key, ctx })
    const file = path.join(OUT, key, 'index.html')
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, html)
    for (const [k, u] of ctx.links) if (!done.has(k) && !queue.has(k)) queue.set(k, u)
    ctx.links.clear()
  }
  log(`pages: ${done.size}`)

  // 404.html: страница несуществующего адреса, ссылки через <base>
  const nf = await fetch(origin + '/__not-found__', { redirect: 'manual' })
  if (nf.status !== 404) errors.push(`404 probe returned HTTP ${nf.status}`)
  fs.writeFileSync(path.join(OUT, '404.html'), transformHtml(await nf.text(), { dir: '', base: BASE_PATH, ctx }))
  for (const k of ctx.links.keys()) if (!done.has(k)) errors.push(`404 page links to unknown page: ${k}`)

  if (CUSTOM_DOMAIN) fs.writeFileSync(path.join(OUT, 'CNAME'), CUSTOM_DOMAIN + '\n')

  // 4. ресурсы
  const get = async (u, headers) => {
    const r = await fetch(origin + u, { headers })
    if (!r.ok) throw new Error(`asset ${u}: HTTP ${r.status}`)
    return Buffer.from(await r.arrayBuffer())
  }
  const write = (rel, data) => {
    const f = path.join(OUT, rel)
    fs.mkdirSync(path.dirname(f), { recursive: true })
    fs.writeFileSync(f, data)
  }
  // css/шрифты Next: берём из .next/static только то, на что есть ссылки
  const staticDir = path.join(ROOT, '.next', 'static')
  const doneStatic = new Set()
  while (doneStatic.size < ctx.statics.size) {
    for (const s of [...ctx.statics]) {
      if (doneStatic.has(s)) continue
      doneStatic.add(s)
      const src = path.join(staticDir, s)
      if (!fs.existsSync(src)) {
        errors.push(`missing static ${s}`)
        continue
      }
      if (s.endsWith('.css')) write('nx/static/' + s, transformCss(fs.readFileSync(src, 'utf8'), s, ctx))
      else write('nx/static/' + s, fs.readFileSync(src))
    }
  }
  for (const [name, { src, w, q }] of ctx.images)
    write('nx/img/' + name, await get(`/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=${q}`, { Accept: 'image/webp' }))
  for (const a of ctx.assets) {
    const p = decodeURIComponent(a)
    if (!fs.existsSync(path.join(OUT, p.slice(1)))) write(p.slice(1), await get(a))
  }
  for (const [name, src] of ctx.ogImages) write('nx/og/' + name, await get(src))
  log(`og images ${ctx.ogImages.size}`)
  log(`static ${ctx.statics.size}, images ${ctx.images.size}, assets ${ctx.assets.size}`)

  // sitemap.xml / robots.txt с сервера: абсолютные URL на SITE_URL, чистые адреса, только существующие страницы
  const sm = await (await fetch(origin + '/sitemap.xml')).text()
  const smUrls = []
  const seen = new Set()
  for (const m of sm.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = /<loc>([^<]*)<\/loc>/.exec(m[1])?.[1]?.trim()
    if (!loc) continue
    const rel = decodeURIComponent(new URL(loc.replace(/&amp;/g, '&')).pathname).replace(BASE_PATH === '/' ? /^\/+/ : new RegExp('^' + BASE_PATH), '').replace(/^\/+|\/+$/g, '')
    if (seen.has(rel) || !fs.existsSync(path.join(OUT, rel, 'index.html'))) {
      if (!seen.has(rel)) errors.push(`sitemap lists a page that is not exported: ${loc}`)
      continue
    }
    seen.add(rel)
    const lastmod = /<lastmod>([^<]*)<\/lastmod>/.exec(m[1])?.[1]
    smUrls.push(`<url><loc>${SITE_URL}/${rel ? rel + '/' : ''}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`)
  }
  if (!smUrls.length) errors.push('sitemap.xml from server is empty')
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${smUrls.join('')}</urlset>\n`)
  const robots = (await (await fetch(origin + '/robots.txt')).text()).replace(/^Sitemap:.*$/gim, '').trimEnd()
  write('robots.txt', `${robots}\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)
  log(`sitemap: ${smUrls.length} urls`)

  // манифест: относительные пути
  const mf = path.join(OUT, 'manifest.webmanifest')
  if (fs.existsSync(mf)) {
    const m = JSON.parse(fs.readFileSync(mf, 'utf8'))
    m.start_url = './'
    m.scope = './'
    for (const i of m.icons || []) i.src = i.src.replace(/^\/+/, '').replace(/[?#].*$/, '')
    fs.writeFileSync(mf, JSON.stringify(m))
  }
  fs.writeFileSync(path.join(OUT, '.nojekyll'), '')

  // 5. проверка
  const { errors: bad, pages } = checkSite(OUT)
  errors.push(...bad)
  if (errors.length) {
    console.error(`[export] FAILED: ${errors.length} problem(s)\n` + errors.slice(0, 100).join('\n'))
    process.exit(1)
  }
  // 6. админка (Sveltia CMS): копируется после проверки, т.к. содержит <script> с CDN
  for (const f of ['index.html', 'config.yml']) {
    if (!fs.existsSync(path.join(ROOT, 'admin', f))) throw new Error(`admin/${f} not found`)
    write('admin/' + f, fs.readFileSync(path.join(ROOT, 'admin', f)))
  }
  log(`OK: ${pages} html files in ${path.relative(ROOT, OUT)}/ (${Math.round((Date.now() - t0) / 1000)} s)`)
  process.exit(0) // сервер next start завершится в обработчике exit
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
