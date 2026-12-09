import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { buildMetadata } from '../../../../../lib/seo'
import { ReviewsView, getReviewsTotal, reviewPageCount } from '../../../../../components/reviews/ReviewsView'

export const revalidate = 86400
export const dynamicParams = true

type Params = { n: string }

export async function generateStaticParams(): Promise<Params[]> {
  try {
    const pages = reviewPageCount(await getReviewsTotal())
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
    path: `/otzyvy/page/${n}`,
    title: `Отзывы о курсах в Краснодаре, страница ${n} — [Школа]`,
    description: `Отзывы родителей и учеников о занятиях по математике и русскому языку, страница ${n}.`,
  })
}

export default async function ReviewsPageN({ params }: { params: Promise<Params> }) {
  const n = parse((await params).n)
  if (!n) notFound()
  if (n === 1) permanentRedirect('/otzyvy')
  if (n > reviewPageCount(await getReviewsTotal())) notFound()
  return <ReviewsView page={n} />
}
