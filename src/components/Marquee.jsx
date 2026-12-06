import { useRef } from 'react'
import { LANGUAGES } from '../config.js'
import useInView from '../hooks/useInView.js'

// Franja de lenguajes en letras gigantes de solo contorno, moviéndose lento.
const ROW_A = LANGUAGES.map((l) => l.name)
const ROW_B = ['Web', 'Bots', 'Mods', 'APIs', 'IA', 'Automatización', 'Juegos', 'SaaS', 'Dashboards']

function Row({ items, reverse, duration }) {
  const content = items.map((t) => (
    <span key={t} className="flex items-center">
      <span className="text-outline px-[0.35em]">{t}</span>
      <span className="text-[0.35em] text-amber/70">✦</span>
    </span>
  ))
  return (
    <div className="flex overflow-hidden">
      <div className="marquee flex shrink-0 items-center" style={{ animationDuration: duration, animationDirection: reverse ? 'reverse' : 'normal' }}>
        {content}
        {content}
      </div>
    </div>
  )
}

export default function Marquee() {
  const ref = useRef(null)
  const inView = useInView(ref)
  return (
    <section ref={ref} data-offscreen={inView ? undefined : ''} aria-label="Lenguajes y especialidades" className="relative overflow-hidden py-16 sm:py-24">
      <div aria-hidden="true" className="-rotate-2 space-y-2 font-display text-[clamp(3rem,10vw,9rem)] leading-none font-extrabold uppercase">
        <Row items={ROW_A} duration="70s" />
        <Row items={ROW_B} reverse duration="90s" />
      </div>
      <p className="sr-only">{[...ROW_A, ...ROW_B].join(', ')}</p>
    </section>
  )
}
