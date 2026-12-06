import { useRef } from 'react'
import { BRAND } from '../config.js'
import useInView from '../hooks/useInView.js'
import { Reveal } from './ui.jsx'

// Firma gigante antes del pie de página: KODEXAR de lado a lado.
export default function Signature() {
  const ref = useRef(null)
  const inView = useInView(ref, { margin: '0px' })
  return (
    <section ref={ref} data-offscreen={inView ? undefined : ''} aria-label={BRAND.name} className="relative overflow-hidden px-2 pt-24 pb-6 sm:pt-36">
      <Reveal>
        <p className="mb-4 text-center font-mono text-[10px] tracking-[0.4em] text-mute sm:text-xs">{BRAND.tagline.toUpperCase()}</p>
        <p aria-hidden="true" className="signature text-center font-display text-[15.8vw] leading-[0.85] font-extrabold tracking-[-0.04em] select-none">
          {BRAND.name}
        </p>
      </Reveal>
    </section>
  )
}
