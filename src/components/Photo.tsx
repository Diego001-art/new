import Image from 'next/image'
import type { Media } from '../payload-types'
import s from './ui.module.css'

type Props = {
  media?: number | Media | null
  /** Подпись заглушки, пока нет фото */
  label: string
  ratio: string
  sizes: string
  priority?: boolean
  radius?: string
  /** Выравнивание подписи заглушки */
  top?: boolean
}

/** Фото из Media или нейтральный блок-заглушка (как в макете). */
export function Photo({ media, label, ratio, sizes, priority, radius = 'var(--radius-md)', top }: Props) {
  const m = media && typeof media === 'object' ? media : null
  const src = m?.sizes?.card?.url ?? m?.url
  const style = { aspectRatio: ratio, borderRadius: radius, alignItems: top ? 'flex-start' : undefined }
  if (m && src) {
    return (
      <div className={s.ph} style={style}>
        <Image src={src} alt={m.alt} fill sizes={sizes} priority={priority} />
      </div>
    )
  }
  return (
    <div className={s.ph} style={style} role="img" aria-label={`Место для фотографии: ${label}`}>
      {label}
    </div>
  )
}
