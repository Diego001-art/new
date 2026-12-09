import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { buildMetadata } from '../../../../../lib/seo'
import { BlogView, blogPageCount, getPostsTotal } from '../../../../../components/blog/BlogView'

export const revalidate = 3600
export const dynamicParams = true

type Params = { n: string }

export async function generateStaticParams(): Promise<Params[]> {
  try {
    const pages = blogPageCount(await getPostsTotal())
    return Array.from({ length: Math.max(0, pages - 1) }, (_, i) => ({ n: String(i + 2) }))
  } catch {
    return []
  }
}

const parse = (n: string) => (/^[1-9]\d{0,3}$/.test(n) ? Number(n) : null)

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const n = parse((await params).n)
  if (!n || n < 2) return {}
  return buildMetadata({
    seo: null,
    path: `/blog/page/${n}`,
    title: `Блог: подготовка к ЕГЭ и ОГЭ, страница ${n} — [Школа]`,
    description: `Статьи учителей школы в Краснодаре о подготовке к ЕГЭ и ОГЭ, страница ${n}.`,
  })
}

export default async function BlogPageN({ params }: { params: Promise<Params> }) {
  const n = parse((await params).n)
  if (!n) notFound()
  if (n === 1) permanentRedirect('/blog')
  if (n > blogPageCount(await getPostsTotal())) notFound()
  return <BlogView page={n} />
}
