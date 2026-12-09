import Image from 'next/image'
import type { Media } from '../payload-types'
import { PhotoPlaceholder } from './PhotoPlaceholder'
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
  /** Какой размер Media брать: card (640w) или hero (1024w) */
  size?: 'card' | 'hero'
  /** object-position для кадрирования */
  position?: string
}

/** Фото из Media или нейтральный блок-заглушка (как в макете). */
export function Photo({ media, label, ratio, sizes, priority, radius = 'var(--radius-md)', top, size = 'card', position }: Props) {
  const m = media && typeof media === 'object' ? media : null
  const src = m?.sizes?.[size]?.url ?? m?.sizes?.card?.url ?? m?.url
  if (m && src) {
    return (
      <div className={s.ph} style={{ aspectRatio: ratio, borderRadius: radius }}>
        <Image
          src={src}
          alt={m.alt}
          fill
          sizes={sizes}
          priority={priority}
          style={position ? { objectPosition: position } : undefined}
          {...(m.blurDataURL ? { placeholder: 'blur' as const, blurDataURL: m.blurDataURL } : {})}
        />
      </div>
    )
  }
  return <PhotoPlaceholder label={label} ratio={ratio} radius={radius} top={top} />
}
