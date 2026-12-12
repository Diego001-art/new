import Link from 'next/link'
import s from './header.module.css'

/**
 * Знак: раскрытая тетрадь из трёх форм: две страницы (currentColor) и жёлтый корешок.
 * Линии «клетки» на страницах видны от 32px; в 16px остаются три сплошные формы.
 */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg className={s.logoMark} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M4 12 29 17v37L4 49z" />
      <path fill="currentColor" d="M60 12 35 17v37l25-5z" />
      <path fill="#E8B024" d="M29 17h6v37h-6z" />
      <g stroke="#fff" strokeWidth="2.5" strokeLinecap="butt" opacity=".9">
        <path d="m10 24 14 2.8M10 33l14 2.8M10 42l14 2.8" />
        <path d="m54 24-14 2.8M54 33l-14 2.8M54 42l-14 2.8" />
      </g>
    </svg>
  )
}

/** «КайрУМ» — одно слово; акцент на «УМ» (на светлом фоне синий на горчичной плашке, на тёмном горчичный текст). */
export function Logo({ name, footer }: { name: string; footer?: boolean }) {
  const m = /^(.+?)(УМ)$/.exec(name)
  return (
    <Link className={`${s.logo} ${footer ? s.logoFooter : ''}`} href="/" aria-label={`${name}: на главную`}>
      <LogoMark />
      <span className={s.wordmark}>
        {m ? (
          <>
            {m[1]}
            <span className={s.accent}>{m[2]}</span>
          </>
        ) : (
          name
        )}
      </span>
    </Link>
  )
}
