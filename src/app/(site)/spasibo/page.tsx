import type { Metadata } from 'next'
import Link from 'next/link'
import { TrackOnMount } from '../../../components/TrackOnMount'
import u from '../../../components/ui.module.css'
import c from '../../../components/catalog/catalog.module.css'

export const metadata: Metadata = {
  title: { absolute: 'Спасибо, заявка принята' },
  robots: { index: false, follow: false },
}

/** Страница после отправки формы без JS (noindex); с JS форма показывает состояние «Спасибо» на месте. */
export default function ThankYouPage() {
  return (
    <section className={`${u.section} ${c.tightPage}`} aria-labelledby="h1">
      <div className={u.container}>
        <h1 id="h1">Спасибо, перезвоним в рабочее время</h1>
        <p className={c.intro}>Заявка принята. Администратор позвонит, подберёт группу и время пробного занятия.</p>
        <p className={c.actions}>
          <Link className={`${u.btn} ${u.primary}`} href="/">
            На главную
          </Link>
        </p>
        <TrackOnMount goal="lead_submit" />
      </div>
    </section>
  )
}
