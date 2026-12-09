import type { Metadata } from 'next'
import { buildMetadata } from '../../../lib/seo'
import { BlogView } from '../../../components/blog/BlogView'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    seo: null,
    path: '/blog',
    title: 'Блог: подготовка к ЕГЭ и ОГЭ, советы родителям — [Школа]',
    description: 'Статьи учителей школы в Краснодаре: как готовиться к ЕГЭ и ОГЭ, как выбрать курсы, что делать, если ребёнок не понимает предмет.',
  })
}

export default function BlogPage() {
  return <BlogView page={1} />
}
