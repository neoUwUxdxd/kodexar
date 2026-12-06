import { useRef, useState } from 'react'
import useScrollProgress from '../hooks/useScrollProgress.js'

// Manifiesto: justo después de caer al agujero, en la oscuridad total.
// Las palabras se encienden una por una mientras haces scroll.
const LINES = [
  { text: 'No hago plantillas.' },
  { text: 'No digo «no se puede».' },
  { text: 'Tu idea entra.' },
  { text: 'Sale funcionando.', glow: true },
]

const WORDS = LINES.flatMap((l, li) => l.text.split(' ').map((w) => ({ w, li, glow: l.glow })))

export default function Manifesto() {
  const ref = useRef(null)
  const line = useRef(null)
  const sig = useRef('')
  const [lit, setLit] = useState(0)
  // React solo se re-renderiza cuando una palabra cambia de estado;
  // la línea del horizonte se actualiza directo en el DOM.
  useScrollProgress(ref, { start: 0.6, length: 1 }, (p) => {
    if (line.current) line.current.style.opacity = p
    const l = p * (WORDS.length + 1.5)
    const s = WORDS.map((_, idx) => (l > idx + 1 ? (l < idx + 2.2 ? 2 : 1) : 0)).join('')
    if (s !== sig.current) {
      sig.current = s
      setLit(l)
    }
  })

  let wi = 0
  return (
    <section id="manifiesto" ref={ref} className="relative h-[260svh] scroll-mt-0 bg-black" aria-label="Manifiesto">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center px-4 sm:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <p className="mb-10 flex items-center gap-2 font-mono text-xs tracking-[0.3em] text-amber/80">
            <span className="size-1.5 rounded-full bg-amber shadow-[0_0_10px_#FFA94D]" /> MANIFIESTO // DESDE EL OTRO LADO
          </p>
          <p className="sr-only">{LINES.map((l) => l.text).join(' ')}</p>
          <div aria-hidden="true" className="font-display text-[clamp(2.1rem,7.2vw,6.4rem)] leading-[1.02] font-extrabold tracking-[-0.02em]">
            {LINES.map((line, li) => (
              <p key={li} className="mb-[0.12em]">
                {line.text.split(' ').map((w, i) => {
                  const idx = wi++
                  const on = lit > idx + 1
                  const fresh = on && lit < idx + 2.2
                  return (
                    <span
                      key={i}
                      className={`inline-block transition-[opacity,filter,color,text-shadow] duration-500 ${on ? 'opacity-100' : 'opacity-[0.09]'} ${
                        line.glow && on ? 'text-accretion' : 'text-white'
                      }`}
                      style={{
                        filter: on ? 'none' : 'blur(2px)',
                        textShadow: fresh && !line.glow ? '0 0 40px rgba(255,190,120,.55)' : 'none',
                      }}
                    >
                      {w}
                      {i < line.text.split(' ').length - 1 ? ' ' : ''}
                    </span>
                  )
                })}
              </p>
            ))}
          </div>
        </div>
        {/* el horizonte que dejaste atrás */}
        <div
          ref={line}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px"
          style={{ opacity: 0, background: 'linear-gradient(90deg, transparent, rgba(255,180,84,.6), rgba(255,232,194,.9), rgba(255,180,84,.6), transparent)' }}
        />
      </div>
    </section>
  )
}
