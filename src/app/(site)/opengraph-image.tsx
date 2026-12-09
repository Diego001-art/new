import { OG_SIZE, OG_TYPE, renderOg } from '../../lib/og'

export const alt = 'Школа подготовки к ЕГЭ и ОГЭ в Краснодаре'
export const size = OG_SIZE
export const contentType = OG_TYPE
export const revalidate = 86400

export default function Image() {
  return renderOg({})
}
