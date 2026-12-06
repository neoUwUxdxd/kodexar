import { useRef, useState } from 'react'
import useInView from '../hooks/useInView.js'
import { Loader2, Play, Terminal } from 'lucide-react'
import { DIVISIONS, LANGUAGES } from '../config.js'
import { Panel, Reveal, Section, SectionHeader } from './ui.jsx'

// Mini disco de acreción: los lenguajes orbitan y el elegido es atraído al centro.
// Truco: el contenedor se aplana (scaleY) para ver las órbitas como elipses, y cada
// etiqueta deshace la rotación y el aplanado para quedar derecha.
const RINGS = [
  { r: 150, time: '46s', items: LANGUAGES.filter((_, i) => i % 2 === 0) },
  { r: 98, time: '30s', items: LANGUAGES.filter((_, i) => i % 2 === 1) },
]
const FLAT = 0.36

function Accretion({ active, onPick }) {
  const lang = LANGUAGES.find((l) => l.id === active)
  const ref = useRef(null)
  const inView = useInView(ref)
  return (
    <div ref={ref} data-offscreen={inView ? undefined : ''} className="relative h-[150px] overflow-hidden border-b border-line bg-[radial-gradient(ellipse_at_center,rgba(255,180,84,0.12),transparent_65%)]" aria-label="Disco de acreción de lenguajes">
      <div className="absolute top-1/2 left-1/2" style={{ transform: `scaleY(${FLAT})` }}>
        {RINGS.map((ring) => (
          <div key={ring.r} className="absolute top-0 left-0">
            <span
              className="absolute rounded-full border border-amber/25"
              style={{ width: ring.r * 2, height: ring.r * 2, left: -ring.r, top: -ring.r, boxShadow: '0 0 30px -6px rgba(255,169,77,.35), inset 0 0 30px -6px rgba(255,169,77,.25)' }}
            />
            <div className="orbit absolute top-0 left-0" style={{ '--orbit-time': ring.time }}>
              {ring.items.map((l, i) => {
                const a = (i / ring.items.length) * 360
                const on = l.id === active
                return (
                  <div key={l.id} className="absolute top-0 left-0" style={{ transform: `rotate(${a}deg) translateX(${ring.r}px)` }}>
                    <div style={{ transform: `rotate(${-a}deg)` }}>
                      <div className="counter-orbit" style={{ '--orbit-time': ring.time }}>
                        <button
                          onClick={() => onPick(l.id)}
                          aria-label={l.name}
                          title={l.name}
                          className={`grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full font-mono text-[9px] font-bold text-white transition duration-500 ${on ? 'scale-0 opacity-0' : 'hover:scale-125'}`}
                          style={{ transform: `scaleY(${1 / FLAT})`, background: `${l.color}55`, boxShadow: `inset 0 0 0 1px ${l.color}aa, 0 0 12px ${l.color}66` }}
                        >
                          {l.name.slice(0, 2).toUpperCase()}
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
      {/* agujero negro central con el lenguaje atraído */}
      <div className="absolute top-1/2 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black shadow-[0_0_0_1.5px_#FFE8C2,0_0_28px_6px_rgba(255,169,77,.55)]">
        <span
          key={lang.id}
          className="grid size-9 place-items-center rounded-full font-mono text-[11px] font-bold text-white"
          style={{ background: `${lang.color}66`, boxShadow: `0 0 18px ${lang.color}`, animation: 'pulled-in .9s cubic-bezier(.16,1,.3,1) both' }}
        >
          {lang.name.slice(0, 2).toUpperCase()}
        </span>
      </div>
      <p className="absolute bottom-2 left-3 font-mono text-[10px] tracking-widest text-mute">ATRAÍDO AL CENTRO: <span className="text-[var(--accent)]">{lang.name}</span></p>
    </div>
  )
}

export default function PolyglotMatrix() {
  const [active, setActive] = useState(LANGUAGES[0].id)
  const [run, setRun] = useState({ id: null, state: 'idle', ms: 0 })
  const lang = LANGUAGES.find((l) => l.id === active)
  const output = run.id === active ? run : { state: 'idle' }

  const execute = () => {
    const ms = 3 + Math.floor(Math.random() * 40)
    setRun({ id: active, state: 'running', ms })
    setTimeout(() => setRun((r) => (r.id === active ? { ...r, state: 'done' } : r)), 650)
  }

  return (
    <Section id="lenguajes" accent={DIVISIONS.core.accent}>
      <SectionHeader
        label="ÓRBITA IV // CORE — Disco de acreción"
        title="Todos los lenguajes caen aquí. Ninguno se resiste."
        desc="Elijo la herramienta correcta para tu problema, no el problema para mi herramienta. Selecciona un lenguaje para ver código real y dónde lo aplico."
      />

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="grid content-start grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {LANGUAGES.map((l, i) => {
            const on = l.id === active
            return (
              <Reveal key={l.id} delay={i * 60}>
              <Panel
                as="button"
                onClick={() => setActive(l.id)}
                aria-pressed={on}
                className={`flex size-full flex-col items-start gap-3 p-4 text-left transition ${on ? 'border-[var(--accent)]/60 bg-[var(--accent)]/[0.07]' : 'hover:bg-white/[0.02]'}`}
              >
                <span className="grid size-9 place-items-center rounded-lg font-mono text-xs font-bold text-white" style={{ background: `${l.color}33`, boxShadow: `inset 0 0 0 1px ${l.color}66` }}>
                  {l.name.slice(0, 2).toUpperCase()}
                </span>
                <span className="text-sm font-semibold text-white">{l.name}</span>
                <span className="h-1 w-full overflow-hidden rounded-full bg-white/5">
                  <span className="block h-full rounded-full bg-[var(--accent)] transition-all duration-700" style={{ width: on ? `${l.level}%` : '0%' }} />
                </span>
              </Panel>
              </Reveal>
            )
          })}
        </div>

        <Reveal delay={200}>
        <Panel className="flex h-full flex-col overflow-hidden">
          <Accretion active={active} onPick={setActive} />
          <div className="flex items-center gap-3 border-y border-line px-4 py-3">
            <span className="size-2.5 rounded-full" style={{ background: lang.color }} />
            <span className="font-display font-semibold text-white">{lang.name}</span>
            <span className="ml-auto font-mono text-xs text-[var(--accent)]">dominio {lang.level}%</span>
          </div>
          <pre key={lang.id} className="min-h-[120px] animate-fade-up overflow-x-auto p-5 font-mono text-sm leading-relaxed text-zinc-200 scroll-thin">{lang.snippet}</pre>
          <div className="flex flex-wrap gap-1.5 px-5 pb-4">
            {lang.uses.map((u) => (
              <span key={u} className="rounded-md bg-[var(--accent)]/15 px-2 py-1 font-mono text-[11px] text-[var(--accent)]">{u}</span>
            ))}
          </div>
          <div className="mt-auto border-t border-line bg-black/60 p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-mono text-xs text-mute"><Terminal className="size-3.5" /> salida</span>
              <button onClick={execute} disabled={output.state === 'running'} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-obsidian transition hover:brightness-110 disabled:opacity-60">
                {output.state === 'running' ? <Loader2 className="size-3.5 animate-spin" /> : <Play className="size-3.5" />} Ejecutar
              </button>
            </div>
            <p className="mt-3 font-mono text-xs text-zinc-400">
              {output.state === 'idle' && '> listo para compilar'}
              {output.state === 'running' && '> compilando…'}
              {output.state === 'done' && <span className="text-[var(--accent)]">✓ build OK en {run.ms}ms · idea → producción</span>}
            </p>
          </div>
        </Panel>
        </Reveal>
      </div>
    </Section>
  )
}
