import s from './ui.module.css'

type Props = {
  /** Подпись заглушки */
  label: string
  ratio: string
  radius?: string
  /** Выравнивание подписи заглушки */
  top?: boolean
}

/** Единая нейтральная заглушка вместо фото (тёплый серый + подпись). */
export function PhotoPlaceholder({ label, ratio, radius = 'var(--radius-md)', top }: Props) {
  return (
    <div
      className={s.ph}
      style={{ aspectRatio: ratio, borderRadius: radius, alignItems: top ? 'flex-start' : undefined }}
      role="img"
      aria-label={`Место для фотографии: ${label}`}
    >
      {label}
    </div>
  )
}
