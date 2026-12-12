import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import { getSettings, isTodo } from './site'

export const OG_SIZE = { width: 1200, height: 630 }
export const OG_TYPE = 'image/png'
export const FALLBACK_NAME = 'КайрУМ'

/** Lora Bold (OFL, кириллица): статичный экземпляр вариативного Lora (satori не читает variable); лицензия: src/assets/fonts/OFL.txt. */
const font = () => readFile(path.join(process.cwd(), 'src/assets/fonts/Lora-Bold.ttf'))

export async function schoolName(): Promise<string> {
  try {
    const s = await getSettings()
    return isTodo(s.name) ? FALLBACK_NAME : s.name
  } catch {
    return FALLBACK_NAME
  }
}

/** Название одним словом: «УМ» горчичным (на синем 7:1). */
function Wordmark({ name }: { name: string }) {
  const m = /^(.+?)(УМ)$/.exec(name)
  if (!m) return <>{name}</>
  return (
    <>
      {m[1]}
      <span style={{ color: '#E8B024' }}>{m[2]}</span>
    </>
  )
}

/** Карточка 1200×630: синий фон, жёлтая полоска, заголовок страницы (или название школы) и подпись школы. */
export async function renderOg(opts: { title?: string; kicker?: string }): Promise<ImageResponse> {
  const school = await schoolName()
  const main = opts.title ?? school
  const size = main.length > 90 ? 56 : main.length > 50 ? 68 : 84
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#0F2A5C', color: '#fff', fontFamily: 'Lora' }}>
        <div style={{ height: 24, width: '100%', background: '#E8B024', display: 'flex' }} />
        <div style={{ position: 'absolute', top: 64, right: 72, display: 'flex' }}>
          <svg width="96" height="96" viewBox="0 0 64 64">
            <path fill="#fff" d="M4 12 29 17v37L4 49zM60 12 35 17v37l25-5z" />
            <path fill="#E8B024" d="M29 17h6v37h-6z" />
          </svg>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 80px' }}>
          {opts.kicker && <div style={{ display: 'flex', fontSize: 32, color: '#E8B024', marginBottom: 28 }}>{opts.kicker}</div>}
          <div style={{ display: 'flex', fontSize: size, lineHeight: 1.15, fontWeight: 700 }}>{opts.title ? main : <Wordmark name={main} />}</div>
          {!opts.title && (
            <div style={{ display: 'flex', fontSize: 44, lineHeight: 1.2, marginTop: 20, color: 'rgba(255,255,255,0.8)' }}>Подготовка к ОГЭ и ЕГЭ · Краснодар</div>
          )}
        </div>
        {opts.title ? (
          <div style={{ display: 'flex', padding: '0 80px 56px', fontSize: 34, color: '#fff', fontWeight: 700 }}><Wordmark name={school} /></div>
        ) : (
          <div style={{ display: 'flex', padding: '0 80px 56px', fontSize: 32, color: '#E8B024', fontWeight: 700 }}>8 (986) 734-62-59</div>
        )}
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: 'Lora', data: await font(), weight: 700, style: 'normal' }] },
  )
}
