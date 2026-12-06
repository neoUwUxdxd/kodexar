import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, Bot, Code2, Gamepad2, Globe } from 'lucide-react'
import { BRAND, DIVISIONS, LANGUAGES, PRICING, STATS } from '../config.js'
import { Panel, Reveal } from './ui.jsx'
import BlackHole, { holeGeometry } from './BlackHole.jsx'

const TABS = [
  { n: '01', div: DIVISIONS.web, icon: Globe, title: 'Desarrollo Web', desc: 'Sitios de alta conversión, e-commerce y SaaS.' },
  { n: '02', div: DIVISIONS.bots, icon: Bot, title: 'Discord Bots', desc: 'Bots a medida con cualquier función.' },
  { n: '03', div: DIVISIONS.mods, icon: Gamepad2, title: 'Mods Multi-Juego', desc: 'Para cualquier juego y motor.' },
  { n: '04', div: DIVISIONS.core, icon: Code2, title: 'Ingeniería Políglota', desc: 'Todos los lenguajes, cero límites.' },
]

function useTick(ms) {
  const [t, setT] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setT((x) => x + 1), ms)
    return () => clearInterval(id)
  }, [ms])
  return t
}

function Ring({ value, label }) {
  const r = 22
  const c = 2 * Math.PI * r
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative size-16">
        <span className="absolute inset-3 rounded-full bg-black shadow-[0_0_18px_-2px_var(--accent)]" />
        <svg viewBox="0 0 56 56" className="relative size-16 -rotate-90 drop-shadow-[0_0_6px_var(--accent)]">
          <circle cx="28" cy="28" r={r} stroke="rgba(255,236,210,0.08)" strokeWidth="3" fill="none" />
          <circle
            cx="28" cy="28" r={r} stroke="var(--accent)" strokeWidth="3" fill="none" strokeLinecap="round"
            strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} style={{ transition: 'stroke-dashoffset 1.2s ease' }}
          />
        </svg>
        <span className="absolute inset-0 grid place-items-center font-mono text-sm font-bold text-white">{value}</span>
      </div>
      <span className="text-[11px] text-mute">{label}</span>
    </div>
  )
}

function WebLive() {
  const [score, setScore] = useState(0)
  const t = useTick(1800)
  useEffect(() => {
    const id = setTimeout(() => setScore(100), 80)
    return () => clearTimeout(id)
  }, [])
  const conv = [24, 31, 38, 42][t % 4]
  return (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="flex items-center gap-2 rounded-lg border border-line bg-black/60 px-3 py-2 font-mono text-xs text-mute">
        <span className="size-2 rounded-full bg-[var(--accent)]" /> https://tu-negocio.mx <span className="ml-auto text-[var(--accent)]">200 OK · 0.4s</span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {['Rendimiento', 'Accesib.', 'Prácticas', 'SEO'].map((l) => <Ring key={l} value={score} label={l} />)}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-line bg-black/60 p-4">
          <p className="text-xs text-mute">Conversión</p>
          <p className="font-mono text-2xl font-bold text-white">+{conv}%</p>
        </div>
        <div className="rounded-xl border border-line bg-black/60 p-4">
          <p className="text-xs text-mute">Core Web Vitals</p>
          <p className="font-mono text-2xl font-bold text-[var(--accent)]">PASS</p>
        </div>
      </div>
    </div>
  )
}

const BOT_LOG = [
  ['gateway', 'Conectado a 128 servidores · 42ms'],
  ['slash', '/tickets-ventas por @cliente_mx'],
  ['ticket', 'Canal #venta-0142 creado'],
  ['economia', '@nova ganó 2,400 🪙 en /casino'],
  ['ia', 'Mensaje tóxico bloqueado (97%)'],
  ['puente', 'FiveM → Discord: 64/64 jugadores'],
]

function BotLive() {
  const t = useTick(900)
  const start = Math.max(0, t - 5)
  const lines = Array.from({ length: Math.min(t + 1, 6) }, (_, i) => [start + i, ...BOT_LOG[(start + i) % BOT_LOG.length]])
  return (
    <div className="flex h-full flex-col rounded-xl border border-line bg-black/60 p-4 font-mono text-xs">
      <p className="mb-3 text-mute">$ node kodexar-bot.js <span className="text-[var(--accent)]">--prod</span></p>
      <ul className="space-y-2">
        {lines.map(([n, tag, msg]) => (
          <li key={n} className="flex gap-2 animate-fade-up">
            <span className="text-[var(--accent)]">[{tag}]</span>
            <span className="text-zinc-300">{msg}</span>
          </li>
        ))}
      </ul>
      <span className="mt-2 inline-block h-4 w-2 animate-blink bg-[var(--accent)]" />
    </div>
  )
}

function ModLive() {
  const t = useTick(400)
  const fps = 238 + ((t * 37) % 19)
  const bars = Array.from({ length: 28 }, (_, i) => 30 + (((i + t) * 53) % 40))
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="grid grid-cols-3 gap-3">
        {[
          ['FPS', fps],
          ['CPU', '0.01ms'],
          ['Δ FPS', '+144'],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl border border-line bg-black/60 p-3">
            <p className="text-[11px] text-mute">{k}</p>
            <p className="font-mono text-xl font-bold text-white">{v}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-1 items-end gap-1 rounded-xl border border-line bg-black/60 p-3">
        {bars.map((h, i) => (
          <span key={i} className="flex-1 rounded-sm bg-[var(--accent)]/80 transition-all duration-300" style={{ height: `${h}%` }} />
        ))}
      </div>
      <p className="font-mono text-[11px] text-mute">frametime estable · inyección sin overhead</p>
    </div>
  )
}

function CoreLive() {
  const t = useTick(2200)
  const lang = LANGUAGES[t % LANGUAGES.length]
  return (
    <div className="flex h-full flex-col rounded-xl border border-line bg-black/60">
      <div className="flex items-center gap-2 border-b border-line px-4 py-2.5 font-mono text-xs">
        <span className="size-2 rounded-full" style={{ background: lang.color }} />
        <span className="text-white">{lang.name}</span>
        <span className="ml-auto text-mute">{t % LANGUAGES.length + 1}/{LANGUAGES.length}</span>
      </div>
      <pre key={lang.id} className="flex-1 animate-fade-up overflow-hidden whitespace-pre-wrap p-4 font-mono text-sm leading-relaxed text-zinc-200">
        {lang.snippet}
      </pre>
      <div className="flex flex-wrap gap-1.5 border-t border-line p-3">
        {lang.uses.map((u) => (
          <span key={u} className="rounded-md bg-[var(--accent)]/15 px-2 py-0.5 font-mono text-[11px] text-[var(--accent)]">{u}</span>
        ))}
      </div>
    </div>
  )
}

const LIVE = { web: WebLive, bots: BotLive, mods: ModLive, core: CoreLive }

const SECRET = 'Radiación de Hawking detectada. Algo sí escapa del vacío: tus ideas, convertidas en código.'

export default function Hero() {
  const [active, setActive] = useState(0)
  const tab = TABS[active]
  const Live = LIVE[tab.div.id]
  const pulse = useRef(0)
  const stage = useRef(null)
  const clicks = useRef(0)
  const [bursts, setBursts] = useState([])
  const [secret, setSecret] = useState(false)

  // Secreto: haz clic en el agujero negro varias veces.
  const onStageClick = (e) => {
    if (e.target.closest('a, button, input, [role="tab"], [role="tablist"]')) return
    const r = stage.current.getBoundingClientRect()
    const g = holeGeometry(r.width, r.height)
    const x = e.clientX - r.left
    const y = e.clientY - r.top
    if (Math.hypot(x - g.x, (y - g.y) * 2.2) > g.s * 2.4) return
    pulse.current = 1
    const id = Date.now() + Math.random()
    setBursts((b) => [...b, { id, x: g.x, y: g.y, s: g.s }])
    setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 1200)
    clicks.current += 1
    if (clicks.current === 7) {
      setSecret(true)
      setTimeout(() => setSecret(false), 9000)
    }
  }

  return (
    <section
      id="top"
      onClick={onStageClick}
      style={{ '--accent': tab.div.accent }}
      className="relative overflow-hidden px-4 pt-[320px] pb-16 sm:px-6 sm:pt-[340px] lg:pt-44"
    >
      <div
        ref={stage}
        className="pointer-events-none absolute inset-x-0 top-0 h-[100svh] min-h-[640px] [mask-image:linear-gradient(#000_70%,transparent)]"
      >
        <BlackHole pulseRef={pulse} className="absolute inset-0 size-full" />
        {/* protege la lectura del texto en escritorio */}
        <div className="hero-shade absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(3,3,4,.85)_0%,rgba(3,3,4,.55)_38%,transparent_58%)] lg:block" />
        {bursts.map((b) => (
          <span key={b.id} className="absolute" style={{ left: b.x, top: b.y }}>
            <span
              className="absolute top-0 left-0 rounded-full border-2 border-horizon"
              style={{ width: b.s * 2, height: b.s * 2, animation: 'shockwave 1s ease-out forwards' }}
            />
            {Array.from({ length: 26 }, (_, i) => (
              <span
                key={i}
                className="absolute top-0 left-0 size-1.5 rounded-full bg-white shadow-[0_0_10px_3px_#FFA94D]"
                style={{ '--a': `${(i * 360) / 26 + Math.random() * 10}deg`, '--d': `${b.s * (2.2 + Math.random() * 3)}px`, animation: 'hawking 1.1s cubic-bezier(.2,.8,.3,1) forwards' }}
              />
            ))}
          </span>
        ))}
      </div>

      <div className="hero-content relative mx-auto max-w-6xl">
        <Reveal>
        <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-black/50 px-3 py-1.5 font-mono text-xs text-mute backdrop-blur">
          <span className="text-[var(--accent)] transition-colors">◉</span> {tab.div.label} <span className="hidden text-white/20 sm:inline">|</span> <span className="hidden sm:inline">{BRAND.role}</span>
        </p>
        <h1 className="max-w-[40rem] font-display text-[2.35rem] leading-[1.08] font-bold tracking-tight text-white sm:text-6xl lg:text-[4.1rem]">
          Si se puede imaginar, <span className="text-accretion">Kodexar lo programa.</span>
        </h1>
        <p className="mt-5 font-mono text-sm tracking-wide text-horizon/80">Todo lo que cae aquí, sale convertido en código.</p>
        </Reveal>
        <Reveal delay={150}>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-mute">
          Soy <strong className="text-white">{BRAND.owner}</strong>, desarrollador y fundador de{' '}
          <strong className="text-white">{BRAND.name}</strong>. Creo páginas web de alta conversión, bots de Discord a medida y mods
          para cualquier videojuego en cualquier lenguaje de programación (atención en Español, English &amp; Français). No te lo
          cuento: pruébalo aquí abajo.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#cotizar" className="btn-horizon inline-flex items-center gap-2 rounded-xl px-5 py-3 font-semibold">
            Cotizar mi proyecto <ArrowRight className="size-4" />
          </a>
          <a href="#web" className="group inline-flex items-center gap-2 rounded-xl border border-line-strong bg-black/50 px-5 py-3 font-semibold text-white backdrop-blur transition hover:border-amber/60">
            <ArrowDown className="size-4 transition group-hover:translate-y-0.5" /> Descender
          </a>
        </div>
        <p className="mt-4 font-mono text-xs text-mute">🇲🇽 {PRICING.paymentNote}</p>
        </Reveal>

        <Reveal delay={300}>
        <Panel className="mt-20 grid overflow-hidden lg:mt-28 lg:grid-cols-[320px_1fr]">
          <div role="tablist" aria-label="Órbitas" className="grid grid-cols-2 border-b border-line lg:grid-cols-1 lg:border-r lg:border-b-0">
            {TABS.map((t, i) => {
              const Icon = t.icon
              const on = i === active
              return (
                <button
                  key={t.n}
                  role="tab"
                  aria-selected={on}
                  onClick={() => setActive(i)}
                  style={{ '--accent': t.div.accent }}
                  className={`group relative flex items-start gap-3 border-line p-4 text-left transition sm:p-5 [&:not(:last-child)]:border-b ${
                    on ? 'bg-white/[0.04]' : 'hover:bg-white/[0.02]'
                  }`}
                >
                  {on && <span className="absolute inset-y-0 left-0 w-0.5 bg-[var(--accent)] shadow-[0_0_16px_var(--accent)]" />}
                  <Icon className={`mt-0.5 size-5 shrink-0 ${on ? 'text-[var(--accent)]' : 'text-mute'}`} />
                  <span>
                    <span className="block font-mono text-[11px] text-mute">[{t.div.orbit} · {t.title}]</span>
                    <span className={`block font-display text-sm font-semibold tracking-wider ${on ? 'text-white' : 'text-zinc-400'}`}>{t.div.label.split(' // ')[1]}</span>
                    <span className="mt-1 hidden text-xs text-mute sm:block">{t.desc}</span>
                  </span>
                </button>
              )
            })}
          </div>
          <div className="min-h-[300px] p-4 sm:p-6">
            <Live key={tab.div.id} />
          </div>
        </Panel>
        </Reveal>

        <p className="mt-10 mb-3 flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-amber/80">
          <span className="size-1.5 rounded-full bg-amber shadow-[0_0_10px_#FFA94D]" /> LECTURAS DEL HORIZONTE
        </p>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
          {STATS.map((s, i) => (
            <Reveal key={s.label} delay={420 + i * 90} className="bg-black/80 p-5">
              <dt className="font-mono text-[11px] tracking-wide text-mute uppercase">{s.label}</dt>
              <dd className="mt-1 font-display text-2xl font-bold text-horizon">{s.value}</dd>
            </Reveal>
          ))}
        </dl>
      </div>

      {secret && (
        <div role="status" className="fixed inset-x-4 bottom-6 z-50 mx-auto max-w-md animate-fade-up rounded-2xl border border-amber/40 bg-black/90 p-4 text-center font-mono text-xs leading-relaxed text-horizon shadow-[0_0_40px_-8px_#FFA94D] backdrop-blur">
          ✦ {SECRET}
        </div>
      )}
    </section>
  )
}
