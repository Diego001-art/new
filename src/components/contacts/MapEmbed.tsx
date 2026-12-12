import { ExternalLink, MapPin, Navigation } from 'lucide-react'
import s from './contacts.module.css'

type Props = { widgetUrl: string; mapUrl: string; routeUrl: string; address: string; compact?: boolean }

/**
 * Карта Яндекса. Без JS: iframe с loading="lazy" лежит поверх заглушки, заглушка видна, пока карта не загрузилась.
 * Ссылки «Открыть» и «Построить маршрут» работают и без карты.
 */
export function MapEmbed({ widgetUrl, mapUrl, routeUrl, address, compact }: Props) {
  return (
    <div className={compact ? `${s.mapWrap} ${s.compact}` : s.mapWrap}>
      <div className={s.map}>
        <div className={s.mapStub} aria-hidden="true">
          <MapPin size={32} strokeWidth={1.75} />
          <p>{address}</p>
        </div>
        <iframe src={widgetUrl} title={`Карта: ${address}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      </div>
      <p className={s.mapLinks}>
        <a href={mapUrl} rel="noopener noreferrer" target="_blank">
          <ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" /> Открыть в Яндекс Картах
        </a>
        <a href={routeUrl} rel="noopener noreferrer" target="_blank">
          <Navigation size={16} strokeWidth={1.75} aria-hidden="true" /> Построить маршрут
        </a>
      </p>
    </div>
  )
}
