import { getPost } from '../../../../lib/content'
import { OG_SIZE, OG_TYPE, renderOg } from '../../../../lib/og'

export const alt = 'Статья блога школы'
export const size = OG_SIZE
export const contentType = OG_TYPE
export const revalidate = 86400

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getPost(slug)
  return renderOg({ title: post?.title, kicker: 'Блог' })
}
