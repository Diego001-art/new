import { getCourse } from '../../../../../lib/catalog'
import { OG_SIZE, OG_TYPE, renderOg } from '../../../../../lib/og'

export const alt = 'Курс школы'
export const size = OG_SIZE
export const contentType = OG_TYPE
export const revalidate = 86400

export default async function Image({ params }: { params: Promise<{ predmet: string; uroven: string }> }) {
  const { predmet, uroven } = await params
  const found = await getCourse(predmet, uroven)
  return renderOg({ title: found?.course.title, kicker: found?.subject.title })
}
