import { renderOg } from '../../../lib/og'

export const revalidate = 86400

/** Общая OG-карточка для страниц без собственной картинки (подставляется в buildMetadata). */
export function GET() {
  return renderOg({})
}
