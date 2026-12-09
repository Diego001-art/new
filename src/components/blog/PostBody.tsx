import Image from 'next/image'
import type { ReactNode } from 'react'
import { RichText, defaultJSXConverters, LinkJSXConverter, type JSXConverters } from '@payloadcms/richtext-lexical/react'
import type { Media } from '../../payload-types'
import { isDev } from '../../lib/site'
import { lexicalToText } from '../../lib/lexical'
import b from './blog.module.css'

type LNode = { type?: string; tag?: string; text?: string; children?: LNode[] }

const TR: Record<string, string> = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' }
const slugify = (t: string) =>
  t.toLowerCase().split('').map((ch) => TR[ch] ?? ch).join('').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'razdel'

/** Заголовки H2 с уникальными id: один и тот же порядок для оглавления и для рендера. */
export function tocOf(content: unknown): { id: string; text: string }[] {
  const root = (content as { root?: LNode } | null)?.root
  const used = new Set<string>()
  const out: { id: string; text: string }[] = []
  for (const n of root?.children ?? []) {
    if (n.type !== 'heading' || n.tag !== 'h2') continue
    const text = lexicalToText({ root: { type: 'root', children: [n] } })
    if (!text) continue
    out.push({ id: uniq(slugify(text), used), text })
  }
  return out
}
const uniq = (base: string, used: Set<string>) => {
  let id = base
  for (let i = 2; used.has(id); i++) id = `${base}-${i}`
  used.add(id)
  return id
}

const plain = (nodes?: LNode[]): string => (nodes ?? []).map((n) => n.text ?? plain(n.children)).join('')

function converters(): JSXConverters {
  const used = new Set<string>()
  const toc = new Map<LNode, string>()
  return {
    ...defaultJSXConverters,
    ...LinkJSXConverter({
      internalDocToHref: ({ linkNode }) => {
        const v = linkNode.fields.doc?.value as { slug?: string; subject?: { slug?: string } } | undefined
        const rel = linkNode.fields.doc?.relationTo
        if (!v || typeof v !== 'object' || !v.slug) return '#'
        if (rel === 'posts') return `/blog/${v.slug}`
        if (rel === 'teachers') return `/uchitelya/${v.slug}`
        if (rel === 'subjects') return `/predmety/${v.slug}`
        if (rel === 'courses') return v.subject && typeof v.subject === 'object' && v.subject.slug ? `/predmety/${v.subject.slug}/${v.slug}` : '/predmety'
        return '#'
      },
    }),
    // заглушки вида [..] в тексте: в dev подсвечиваем как .todo (форматирование сохраняется)
    text: (args) => {
      const base = defaultJSXConverters.text as (a: typeof args) => ReactNode
      const t = String((args.node as { text?: string }).text ?? '')
      if (!isDev || !/\[[^\]]+\]/.test(t)) return base(args)
      return t.split(/(\[[^\]]+\])/g).map((seg, i) => {
        if (!seg) return null
        const out = base({ ...args, node: { ...args.node, text: seg } } as typeof args)
        return /^\[[^\]]+\]$/.test(seg) ? (
          <span key={i} className="todo">
            {out}
          </span>
        ) : (
          <span key={i}>{out}</span>
        )
      })
    },
    heading: ({ node, nodesToJSX }) => {
      const children = nodesToJSX({ nodes: node.children })
      const tag = node.tag === 'h3' ? 'h3' : 'h2'
      const Tag = tag as 'h2'
      if (tag === 'h3') return <Tag>{children}</Tag>
      const text = plain(node.children as LNode[])
      const key = node as unknown as LNode
      if (!toc.has(key)) toc.set(key, uniq(slugify(text), used))
      return <Tag id={toc.get(key)}>{children}</Tag>
    },
    upload: ({ node }) => {
      const doc = (node as unknown as { value?: Media | number; fields?: { alt?: string } }).value
      if (!doc || typeof doc !== 'object' || !doc.url || !doc.mimeType?.startsWith('image/')) return null
      const src = doc.sizes?.hero?.url ?? doc.url
      const w = doc.sizes?.hero?.width ?? doc.width ?? 1200
      const h = doc.sizes?.hero?.height ?? doc.height ?? 675
      const alt = (node as unknown as { fields?: { alt?: string } }).fields?.alt || doc.alt || ''
      return (
        <figure className={b.figure}>
          <Image src={src} alt={alt} width={w} height={h} sizes="(min-width:1024px) 760px, 100vw" />
          {doc.caption && <figcaption>{doc.caption}</figcaption>}
        </figure>
      )
    },
    table: ({ node, nodesToJSX }) => {
      const rows = (node.children ?? []) as { children?: { headerState?: number }[] }[]
      const firstIsHead = !!rows[0]?.children?.every((c) => (c.headerState ?? 0) > 0)
      const head = firstIsHead ? nodesToJSX({ nodes: [node.children[0]] }) : null
      const body = nodesToJSX({ nodes: firstIsHead ? node.children.slice(1) : node.children })
      return (
        <div className={b.tableWrap} tabIndex={0}>
          <table>
            {head && <thead>{head}</thead>}
            <tbody>{body}</tbody>
          </table>
        </div>
      )
    },
    tablecell: ({ node, nodesToJSX }) => {
      const n = node as unknown as { headerState?: number; colSpan?: number; rowSpan?: number }
      const Tag = (n.headerState ?? 0) > 0 ? 'th' : 'td'
      return (
        <Tag colSpan={n.colSpan && n.colSpan > 1 ? n.colSpan : undefined} rowSpan={n.rowSpan && n.rowSpan > 1 ? n.rowSpan : undefined}>
          {nodesToJSX({ nodes: node.children })}
        </Tag>
      )
    },
  } as JSXConverters
}

export function PostBody({ content }: { content: unknown }): ReactNode {
  return <RichText data={content as never} converters={converters()} className={b.prose} />
}
