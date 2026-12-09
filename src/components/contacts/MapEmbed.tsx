'use client'

import { MapPin } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import s from './contacts.module.css'
import u from '../ui.module.css'

type Props = { widgetUrl: string; mapUrl?: string | null; address: string }

/** Карта Яндекса: пока виджет не загружен, статичная заглушка; iframe создаётся по клику или при подходе к блоку. */
export function MapEmbed({ widgetUrl, mapUrl, address }: Props) {
  const [load, setLoad] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = box.current
    if (!el || load || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (e) => {
        if (e.some((x) => x.isIntersecting)) {
          setLoad(true)
          io.disconnect()
        }
      },
      { rootMargin: '200px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [load])

  return (
    <div ref={box} className={s.map}>
      {load ? (
        <iframe src={widgetUrl} title={`Карта: ${address}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      ) : (
        <div className={s.mapStub}>
          <MapPin size={32} strokeWidth={1.75} aria-hidden="true" />
          <p>{address}</p>
          <button type="button" className={`${u.btn} ${u.secondary} ${u.sm}`} onClick={() => setLoad(true)}>
            Показать карту
          </button>
          {mapUrl && (
            <a href={mapUrl} rel="noopener noreferrer" target="_blank">
              Открыть на Яндекс Картах
            </a>
          )}
        </div>
      )}
    </div>
  )
}
