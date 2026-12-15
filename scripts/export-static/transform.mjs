/**
 * Пост-обработка HTML/CSS для статического экспорта (без внешних зависимостей, на строках и регулярках:
 * разметка Next.js предсказуемая). Все ссылки превращаются в относительные, страницы лежат в <путь>/index.html.
 */
import path from 'node:path'
import { createHash } from 'node:crypto'

const posix = path.posix
const ASSET_RE = /\.[a-z0-9]{2,12}$/i
const VARIANT_QUERY = ['rubrika', 'predmet'] // фильтры списков: /blog?rubrika=ege -> blog-ege/

const decodeAmp = (s) => s.replace(/&amp;/g, '&')
const encodeAmp = (s) => s.replace(/&/g, '&amp;')

/** Ключ страницы (путь без слэшей по краям) и URL для запроса к серверу. */
export function pageTarget(pathname, searchParams) {
  let p = decodeURIComponent(pathname).replace(/^\/+|\/+$/g, '')
  let fetchUrl = pathname
  const q = new URLSearchParams()
  for (const k of VARIANT_QUERY) {
    const v = searchParams.get(k)
    if (v) {
      p += '-' + v.replace(/[^A-Za-z0-9_-]/g, '-')
      q.set(k, v)
    }
  }
  const qs = q.toString()
  return { key: p, fetchUrl: fetchUrl + (qs ? '?' + qs : '') }
}

/** Относительная ссылка на каталог страницы `key` со страницы, лежащей в каталоге `fromDir`. */
export function relDir(fromDir, key) {
  const r = posix.relative(fromDir || '.', key || '.')
  return r === '' ? './' : r + '/'
}

/** Удаляет элемент `tag`, открывающий тег которого содержит `marker`; учитывает вложенность. */
function removeBalanced(html, marker, tag) {
  const at = html.indexOf(marker)
  if (at < 0) return html
  const start = html.lastIndexOf('<' + tag, at)
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'g')
  re.lastIndex = start
  let depth = 0
  for (let m; (m = re.exec(html)); ) {
    depth += m[1] ? -1 : 1
    if (depth === 0) return html.slice(0, start) + html.slice(re.lastIndex)
  }
  return html
}

const YM_ID = /^\d+$/.test(String(process.env.NEXT_PUBLIC_YM_ID || '').trim()) ? String(process.env.NEXT_PUBLIC_YM_ID).trim() : ''

/** Стандартный сниппет Метрики + один делегированный обработчик целей (click_phone, click_whatsapp, click_telegram, click_max). */
export function metrikaSnippet(id) {
  return (
    '<script data-keep="">' +
    '(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();' +
    'k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})' +
    '(window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");' +
    `ym(${id},"init",{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:false});` +
    'document.addEventListener("click",function(e){var el=e.target&&e.target.closest&&e.target.closest("[data-goal]");' +
    `if(el)ym(${id},"reachGoal",el.getAttribute("data-goal"),{page:location.pathname})});` +
    '</script>'
  )
}

const BANNER =
  '<div style="background:#0F2A5C;color:#fff;font-size:13px;padding:6px;text-align:center;line-height:1.4">КайрУМ — подготовка к ОГЭ и ЕГЭ в Краснодаре · <a href="tel:+79867346259" style="color:#fff;text-decoration:underline">8 (986) 734-62-59</a></div>'
const FORM_NOTE = '<p style="font-size:12px;opacity:.75;margin:0 0 8px">Превью: отправка заявок отключена</p>'

const OG_META_RE = /<meta\b[^>]*(?:property|name)="(?:og:image|twitter:image)"[^>]*>/g
const IMG_EXT_RE = /\.(png|jpe?g|webp|gif)$/i

/** Имя файла в nx/og/ для картинки, доступной по пути с query (/blog/x/opengraph-image?abc, /og/default, /api/media/file/a.jpg). */
export function ogFileName(pathname) {
  const p = decodeURIComponent(pathname).replace(/^\/+/, '')
  const m = IMG_EXT_RE.exec(p)
  const stem = (m ? p.slice(0, m.index) : p).replace(/\/?opengraph-image$/, '').replace(/^api\/media\/file\//, 'media/')
  const slug = stem.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'index'
  return `${slug}.${m ? m[1].toLowerCase().replace('jpeg', 'jpg') : 'png'}`
}

/** og:image/twitter:image -> `${siteUrl}/nx/og/<файл>`; запрос картинки к серверу запоминается в ctx.ogImages (файл -> путь с query). */
function rewriteOgImages(html, ctx, ensure) {
  const site = new URL(ctx.siteUrl)
  const abs = (name) => `${ctx.siteUrl}/nx/og/${name}`
  html = html.replace(OG_META_RE, (tag) =>
    tag.replace(/(\scontent=")([^"]*)"/, (all, p, v) => {
      let u
      try {
        u = new URL(decodeAmp(v), ctx.origin)
      } catch {
        return all
      }
      if (u.origin !== ctx.origin && u.host !== site.host) return all // внешняя картинка: как есть
      const bp = site.pathname.replace(/\/+$/, '') // base path ('/new'): сервер его не знает
      const pn = bp && (u.pathname === bp || u.pathname.startsWith(bp + '/')) ? u.pathname.slice(bp.length) : u.pathname
      const name = ogFileName(pn)
      ctx.ogImages.set(name, pn + u.search)
      return `${p}${abs(name)}"`
    }),
  )
  if (ensure && !/property="og:image"/.test(html)) {
    ctx.ogImages.set('og-default.png', '/og/default')
    const u = abs('og-default.png')
    html = html.replace('</head>', `<meta property="og:image" content="${u}"/><meta name="twitter:image" content="${u}"/></head>`)
  }
  return html
}

/**
 * @param html исходный HTML страницы
 * @param o { dir: каталог страницы относительно корня сайта ('' для главной), base?: '/new/' (для 404), ctx }
 * ctx: { origin, siteUrl, links:Set, images:Map, statics:Set, assets:Set }
 */
export function transformHtml(html, o) {
  const { ctx } = o
  const dir = o.base ? '' : o.dir

  // 1. скрипты (кроме JSON-LD и маленьких inline-скриптов с data-keep) и предзагрузка JS
  html = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, (m) => (/type="application\/ld\+json"/.test(m) || /\sdata-keep(=|\s|>)/.test(m) ? m : ''))
  html = html.replace(/<link\b[^>]*>/g, (m) => {
    if (/\bas="(script|fetch)"/.test(m) || /rel="modulepreload"/.test(m) || /href="[^"]*\.js(\?[^"]*)?"/.test(m)) return ''
    return m
  })
  // 1a. Яндекс Метрика (NEXT_PUBLIC_YM_ID): тег и цели по data-goal; в статике нет React-компонента YandexMetrika
  if (YM_ID) html = html.replace(/<\/head>/, metrikaSnippet(YM_ID) + '</head>')
  // 2. cookie-баннер
  html = removeBalanced(html, 'aria-label="Использование cookie"', 'div')
  // 3. OG/Twitter-картинки: динамические маршруты сохраняются как статичные файлы nx/og/*, в тегах абсолютные URL
  html = rewriteOgImages(html, ctx, !o.base)
  // 4. мобильное меню на <details> (без JS)
  const navLinks = (/<nav\b[^>]*aria-label="Основное меню"[^>]*>([\s\S]*?)<\/nav>/.exec(html) || [])[1] || ''
  const items = [...navLinks.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)]
    .map(
      (m) =>
        `<a href="${m[1]}" style="display:block;padding:12px 0;color:inherit;text-decoration:none;font-weight:600">${m[2].replace(/<[^>]+>/g, '')}</a>`,
    )
    .join('')
  html = html.replace(/<button\b[^>]*aria-controls="mobile-menu"[^>]*>([\s\S]*?)<\/button>/, (_, icon) =>
    `<details style="position:relative"><summary aria-label="Открыть меню" style="list-style:none;cursor:pointer;width:48px;height:48px;display:grid;place-items:center">${icon}</summary><div style="position:fixed;left:0;right:0;top:64px;background:#fff;padding:8px 20px 20px;box-shadow:0 8px 24px rgba(0,0,0,.15);z-index:50;text-align:left">${items}</div></details>`,
  )
  // 5. формы: отправка отключена
  html = html.replace(/<form\b([^>]*)>([\s\S]*?)<\/form>/g, (_, attrs, inner) => {
    attrs = attrs.replace(/\s(action|method|onsubmit)="[^"]*"/g, '')
    inner = inner.replace(/<button\b[^>]*type="submit"/, (b) => FORM_NOTE + b)
    return `<form${attrs} action="#">${inner}</form>`
  })
  // 6. плашка превью
  html = html.replace(/<body\b[^>]*>/, (m) => m + BANNER)
  // 7. <base> для 404 (страница отдаётся с любой глубины)
  if (o.base) html = html.replace(/<head>/, `<head><base href="${o.base}"/>`)

  // 8. адреса
  const toPath = (v, isLink) => {
    if (v.startsWith(ctx.origin)) return v.slice(ctx.origin.length) || '/'
    if (isLink && (v === ctx.siteUrl || v.startsWith(ctx.siteUrl + '/') || v.startsWith(ctx.siteUrl + '?') || v.startsWith(ctx.siteUrl + '#')))
      return v.slice(ctx.siteUrl.length) || '/'
    return v
  }
  const rewrite = (raw, isLink = true) => {
    const v = toPath(decodeAmp(raw).trim(), isLink)
    if (!v.startsWith('/') || v.startsWith('//')) return raw
    const u = new URL(v, 'http://x')
    const hash = u.hash
    const up = u.pathname
    if (up.startsWith('/_next/static/')) {
      ctx.statics.add(up.slice('/_next/static/'.length))
      return posix.relative(dir || '.', 'nx/static/' + up.slice('/_next/static/'.length)) || '.'
    }
    if (up === '/_next/image') {
      const src = u.searchParams.get('url')
      const w = Math.min(Number(u.searchParams.get('w') || 0), 1080) // src-fallback (3840) не нужен
      const q = Number(u.searchParams.get('q') || 75)
      const base = posix.basename(decodeURIComponent(src)).replace(/\.[a-z0-9]+$/i, '').replace(/[^A-Za-z0-9._-]/g, '-')
      let name = `${base}-${w}.webp`
      const prev = ctx.images.get(name)
      if (prev && prev.src !== src) name = `${base}-${createHash('sha1').update(src).digest('hex').slice(0, 6)}-${w}.webp`
      ctx.images.set(name, { src, w, q })
      return posix.relative(dir || '.', 'nx/img/' + name)
    }
    if (up.startsWith('/api/') || ASSET_RE.test(up)) {
      const clean = decodeURIComponent(up).slice(1)
      ctx.assets.add(up)
      return posix.relative(dir || '.', clean) + hash
    }
    const t = pageTarget(up, u.searchParams)
    ctx.links.set(t.key, t.fetchUrl)
    return relDir(dir, t.key) + hash
  }
  // canonical и og:url: со слешем на конце, как отдаются страницы статики и как в sitemap.xml
  const slash = (v) => {
    if (!(v === ctx.siteUrl || v.startsWith(ctx.siteUrl + '/'))) return v
    const [p, q = ''] = v.split(/(?=[?#])/)
    const rest = p.slice(ctx.siteUrl.length)
    return (/\/$|\.[a-z0-9]+$/i.test(rest) ? p : p + '/') + q
  }
  html = html
    .replace(/(<link rel="canonical" href=")([^"]*)"/g, (_, pre, v) => `${pre}${slash(v)}"`)
    .replace(/(<meta property="og:url" content=")([^"]*)"/g, (_, pre, v) => `${pre}${slash(v)}"`)
  // canonical и прочие абсолютные ссылки <link> оставляем как есть
  html = html.replace(/<(a|link|img|source|use)\b[^>]*>/g, (tag, name) => {
    if (name === 'link' && /rel="canonical"/.test(tag)) return tag
    return tag
      .replace(/(\s(?:href|src)=")([^"]*)"/g, (_, p, v) => `${p}${encodeAmp(rewrite(v, name === 'a'))}"`)
      .replace(/(\s(?:srcset|imagesrcset)=")([^"]*)"/gi, (_, p, v) => {
        const parts = v.split(',').map((x) => x.trim()).filter(Boolean)
        const keep = parts.filter((x) => /[?&;]w=(640|1080)(&|;|\s|$)/.test(x))
        return `${p}${(keep.length ? keep : parts).map((x) => {
          const [u, ...rest] = x.split(/\s+/)
          return [encodeAmp(rewrite(u, false)), ...rest].join(' ')
        }).join(', ')}"`
      })
  })
  // url(...) в inline-стилях и <style>
  html = html.replace(/url\(\s*(?:&quot;|['"])?(\/[^)'"&\s]+)(?:&quot;|['"])?\s*\)/g, (_, u) => `url(${encodeAmp(rewrite(u, false))})`)
  return html
}

/** CSS в nx/static/<...>.css: ссылки /_next/static/... -> относительные от css; относительные ссылки (../media/x) тоже попадают в список копируемых файлов. */
export function transformCss(css, cssPathUnderStatic, ctx) {
  return css.replace(/url\(\s*(['"]?)([^)'"\s]+)\1\s*\)/g, (all, q, u) => {
    if (/^(data:|#|https?:)/.test(u)) return all
    const clean = u.replace(/[?#].*$/, '')
    if (clean.startsWith('/_next/static/')) {
      const target = clean.slice('/_next/static/'.length)
      ctx.statics.add(target)
      return `url(${q}${posix.relative(posix.dirname(cssPathUnderStatic), target)}${q})`
    }
    if (!clean.startsWith('/')) ctx.statics.add(posix.normalize(posix.join(posix.dirname(cssPathUnderStatic), clean)))
    return all
  })
}
