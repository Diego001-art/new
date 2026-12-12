/**
 * Проверка собранной статики: каждый href/src/srcset/url() ведёт на существующий файл или каталог (с index.html),
 * href не оканчивается на .html, нет абсолютных (от корня) и localhost-ссылок.
 * Запуск: node scripts/export-static/check.mjs [каталог]   (по умолчанию out-static)
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export function checkSite(root) {
  const errors = []
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]))
  const files = walk(root)
  const rel = (f) => path.relative(root, f).split(path.sep).join('/')
  const exists = (p) => fs.existsSync(path.join(root, p))

  const verify = (page, baseDir, raw, kind) => {
    const v = raw.replace(/&amp;/g, '&').replace(/^%23/, '#').trim()
    if (!v || v.startsWith('#') || /^(mailto:|tel:|data:|javascript:)/i.test(v) || /^(https?:)?\/\//i.test(v)) return
    if (v.startsWith('/')) return errors.push(`${page}: absolute path ${kind}="${v}"`)
    const p = v.replace(/[?#].*$/, '')
    if (/\.html$/i.test(p)) errors.push(`${page}: ${kind} ends with .html: ${v}`)
    const target = path.posix.normalize(path.posix.join(baseDir, decodeURIComponent(p)))
    if (target.startsWith('..')) return errors.push(`${page}: ${kind} leaves site root: ${v}`)
    const isDir = p === '' || p.endsWith('/') || p === '.' || p.endsWith('..')
    const ok = isDir ? exists(path.posix.join(target, 'index.html')) : exists(target)
    if (!ok) errors.push(`${page}: broken ${kind}="${v}" -> ${target}`)
  }

  for (const f of files) {
    const page = rel(f)
    if (page.endsWith('.html') && !page.startsWith('admin/')) { // админка (Sveltia) — со своим скриптом
      const html = fs.readFileSync(f, 'utf8')
      const baseHref = (/<base\b[^>]*href="([^"]*)"/.exec(html) || [])[1]
      // 404 живёт с <base href="/new/">: ссылки считаются от корня сайта
      const baseDir = baseHref ? '' : path.posix.dirname(page)
      if (baseHref && page !== '404.html') errors.push(`${page}: unexpected <base>`)
      if (page !== 'index.html' && page !== '404.html' && !page.endsWith('/index.html')) errors.push(`${page}: page is not <path>/index.html`)
      const stripped = html.replace(/<script type="application\/ld\+json"[\s\S]*?<\/script>/g, "").replace(/<script data-keep[^>]*>[\s\S]*?<\/script>/g, "")
      if (/<script\b/.test(stripped)) errors.push(`${page}: <script> left`)
      if (/localhost|127\.0\.0\.1/.test(stripped)) errors.push(`${page}: localhost reference`)
      if (/_next\//.test(stripped)) errors.push(`${page}: _next reference`)
      for (const m of stripped.matchAll(/<(a|link|img|source|use)\b[^>]*>/g)) {
        const tag = m[0]
        if (m[1] === 'link' && /rel="canonical"/.test(tag)) continue
        for (const a of tag.matchAll(/\s(href|src)="([^"]*)"/g)) verify(page, baseDir, a[2], a[1])
        for (const a of tag.matchAll(/\s(?:srcset|imagesrcset)="([^"]*)"/gi))
          for (const item of a[1].split(',')) if (item.trim()) verify(page, baseDir, item.trim().split(/\s+/)[0], 'srcset')
      }
      for (const m of stripped.matchAll(/url\(\s*(?:&quot;|['"])?([^)'"&\s]+)(?:&quot;|['"])?\s*\)/g)) verify(page, baseDir, m[1], 'url()')
    } else if (page.endsWith('.css')) {
      const css = fs.readFileSync(f, 'utf8')
      for (const m of css.matchAll(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/g)) verify(page, path.posix.dirname(page), m[2], 'css url()')
    }
  }
  if (!exists('index.html')) errors.push('index.html missing')
  if (!exists('404.html')) errors.push('404.html missing')
  if (!exists('.nojekyll')) errors.push('.nojekyll missing')
  if (files.some((f) => f.endsWith('.js'))) errors.push('.js files present')
  return { errors, pages: files.filter((f) => f.endsWith('.html')).length }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = path.resolve(process.argv[2] || 'out-static')
  const { errors, pages } = checkSite(root)
  if (errors.length) {
    console.error(`[check] FAILED: ${errors.length} problem(s)\n` + errors.slice(0, 100).join('\n'))
    process.exit(1)
  }
  console.log(`[check] OK: ${pages} html pages, all links resolve`)
}
