import type { Metadata } from 'next'
import { buildMetadata } from '../../../lib/seo'
import { ReviewsView } from '../../../components/reviews/ReviewsView'

export const revalidate = 86400

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    seo: null,
    path: '/otzyvy',
    title: 'Отзывы о курсах ЕГЭ и ОГЭ в Краснодаре — [Школа]',
    description: 'Отзывы родителей и учеников о занятиях по математике и русскому языку: курсы, учителя, результаты. Ссылки на отзывы на Яндекс Картах и в 2ГИС.',
  })
}

export default function ReviewsPage() {
  return <ReviewsView page={1} />
}
