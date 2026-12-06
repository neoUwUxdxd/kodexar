import { useRef, useState } from 'react'
import { BRAND } from '../config.js'
import useScrollProgress from '../hooks/useScrollProgress.js'
import { Reveal, Section, SectionHeader } from './ui.jsx'

// Cómo trabajo: 4 fases unidas por una órbita que se dibuja con el scroll.
const STEPS = [
  { n: 'I', name: 'Señal', text: `Cotizas aquí y me envías tu idea por WhatsApp. Respondo en menos de 24 h.` },
  { n: 'II', name: 'Órbita', text: 'Confirmamos juntos el alcance, el precio final y la fecha de entrega.' },
  { n: 'III', name: 'Código', text: 'Lo construyo en el lenguaje que mejor le quede. Las rondas de ajustes de tu paquete van incluidas.' },
  { n: 'IV', name: 'Lanzamiento', text: `Tu proyecto sale del vacío funcionando, listo para tus clientes.` },
]

// Órbita: curva cúbica de (0,130) a (1000,130) con controles arriba.
const P0 = [0, 130]
const P1 = [260, -40]
const P2 = [740, -40]
const P3 = [1000, 130]
function bezier(t) {
  const u = 1 - t
  const x = u * u * u * P0[0] + 3 * u * u * t * P1[0] + 3 * u * t * t * P2[0] + t * t * t * P3[0]
  const y = u * u * u * P0[1] + 3 * u * u * t * P1[1] + 3 * u * t * t * P2[1] + t * t * t * P3[1]
  return [x, y]
}
const NODES = [0.1, 0.37, 0.63, 0.9]

export default function Process() {
  const ref = useRef(null)
  const path = useRef(null)
  const bar = useRef(null)
  const [reached, setReached] = useState(0) // cuántas fases ya tocó la órbita
  // La órbita y la línea se dibujan directo en el DOM; React solo cambia
  // cuando se enciende una fase.
  useScrollProgress(ref, { start: 0.8, length: 0.6 }, (p) => {
    const drawn = Math.min(1, p * 1.25)
    path.current?.setAttribute('stroke-dashoffset', String(1 - drawn))
    if (bar.current) bar.current.style.transform = `scaleY(${drawn})`
    const n = NODES.filter((t) => drawn >= t).length
    setReached((old) => (old === n ? old : n))
  })

  return (
    <Section id="proceso" accent="#FFB454">
      <SectionHeader
        label="TRAYECTORIA // CÓMO TRABAJO"
        title="De una idea a algo que funciona."
        desc={`Sin sorpresas: así viaja tu proyecto desde que me escribes hasta que está en manos de tus clientes. Atención directa con ${BRAND.owner}.`}
      />

      <div ref={ref} className="relative">
        {/* Escritorio: órbita curva */}
        <div className="relative hidden lg:block" style={{ height: 170, willChange: 'transform' }} aria-hidden="true">
          <svg viewBox="-20 -60 1040 220" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
            <path d="M0 130 C260 -40 740 -40 1000 130" fill="none" stroke="rgba(255,236,210,.08)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <path
              d="M0 130 C260 -40 740 -40 1000 130"
              fill="none"
              stroke="url(#orbit-grad)"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset="1"
              ref={path}
              style={{ filter: 'drop-shadow(0 0 6px rgba(255,169,77,.8))' }}
            />
            <defs>
              <linearGradient id="orbit-grad" x1="0" x2="1">
                <stop offset="0" stopColor="#C2410C" />
                <stop offset=".5" stopColor="#FFB454" />
                <stop offset="1" stopColor="#FFE8C2" />
              </linearGradient>
            </defs>
          </svg>
          {NODES.map((t, i) => {
            const [x, y] = bezier(t)
            const on = i < reached
            return (
              <span
                key={i}
                className={`absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition duration-500 ${
                  on ? 'border-horizon bg-amber shadow-[0_0_20px_4px_rgba(255,169,77,.7)]' : 'border-line-strong bg-black'
                }`}
                style={{ left: `${((x + 20) / 1040) * 100}%`, top: `${((y + 60) / 220) * 100}%` }}
              />
            )
          })}
        </div>

        <ol className="relative grid gap-6 lg:-mt-2 lg:grid-cols-4">
          {/* Celular: línea vertical que se llena */}
          <span aria-hidden="true" className="absolute top-2 bottom-2 left-[7px] w-px bg-line lg:hidden" />
          <span
            ref={bar}
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[7px] w-px origin-top bg-gradient-to-b from-ember via-amber to-horizon shadow-[0_0_8px_#FFA94D] lg:hidden"
            style={{ transform: 'scaleY(0)' }}
          />
          {STEPS.map((s, i) => {
            const on = i < reached
            return (
              <Reveal as="li" key={s.n} delay={i * 120} className="relative pl-9 lg:pl-0">
                <span
                  aria-hidden="true"
                  className={`absolute top-1.5 left-0 size-[15px] rounded-full border-2 transition duration-500 lg:hidden ${
                    on ? 'border-horizon bg-amber shadow-[0_0_14px_3px_rgba(255,169,77,.7)]' : 'border-line-strong bg-black'
                  }`}
                />
                <p className={`font-mono text-xs tracking-[0.3em] transition-colors duration-500 ${on ? 'text-amber' : 'text-mute'}`}>FASE {s.n}</p>
                <h3 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">{s.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-mute">{s.text}</p>
              </Reveal>
            )
          })}
        </ol>
      </div>
    </Section>
  )
}
