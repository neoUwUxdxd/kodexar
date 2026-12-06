import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, Bot, Code2, Gamepad2, Globe, Play } from 'lucide-react'
import { BRAND, DIVISIONS, LANGUAGES, PRICING, STATS } from '../config.js'
import { Panel, Reveal, Section } from './ui.jsx'
import BlackHole, { fallProgress, holeGeometry } from './BlackHole.jsx'
import { onScrollFrame } from '../scroll.js'
import useInView from '../hooks/useInView.js'

const TABS = [
  { n: '01', div: DIVISIONS.web, icon: Globe, title: 'Desarrollo Web', desc: 'Sitios de alta conversión, e-commerce y SaaS.' },
  { n: '02', div: DIVISIONS.bots, icon: Bot, title: 'Discord Bots', desc: 'Bots a medida con cualquier función.' },
  { n: '03', div: DIVISIONS.mods, icon: Gamepad2, title: 'Mods Multi-Juego', desc: 'Para cualquier juego y motor.' },
  { n: '04', div: DIVISIONS.core, icon: Code2, title: 'Ingeniería Políglota', desc: 'Todos los lenguajes, cero límites.' },
]

// Contador que avanza cada `ms`, solo mientras el panel está en pantalla.
function useTick(ms, active = true) {
  const [t, setT] = useState(0)
  useEffect(() => {
    if (!active) return
    const id = setInterval(() => setT((x) => x + 1), ms)
    return () => clearInterval(id)
  }, [ms, active])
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

function WebLive({ active }) {
  const [score, setScore] = useState(0)
  const t = useTick(1800, active)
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

function BotLive({ active }) {
  const t = useTick(900, active)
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

function ModLive({ active }) {
  const t = useTick(400, active)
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

function CoreLive({ active }) {
  const t = useTick(2200, active)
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

// ─────────────────────────────────────────────────────────────
//  INICIO: agujero negro gigante al centro + título monumental.
//  La sección mide 220svh y la escena se queda fija (sticky): al hacer
//  scroll la cámara cae al agujero hasta que la oscuridad llena todo.
// ─────────────────────────────────────────────────────────────
export default function Hero() {
  const pulse = useRef(0)
  const stage = useRef(null)
  const fallRef = useRef(null)
  const clicks = useRef(0)
  const [bursts, setBursts] = useState([])
  const [secret, setSecret] = useState(false)

  // El título es absorbido por el agujero mientras caes. Se escriben directo
  // transform/opacity/filter (propiedades que no se heredan): así no se
  // recalcula el estilo de todo el contenido en cada frame.
  useEffect(() => {
    let lastF = -1
    return onScrollFrame({
      read: () => {
        const f = Math.round(fallProgress() * 10000) / 10000
        return f !== lastF ? f : undefined
      },
      write: (f) => {
        lastF = f
        const el = fallRef.current
        if (!el) return
        el.style.transform = f ? `translateY(${(f * -32).toFixed(3)}vh) scale(${(1 - f * 0.55).toFixed(4)})` : ''
        el.style.opacity = f ? (1 - f * 1.8).toFixed(4) : ''
        el.style.filter = f ? `blur(${(f * 12).toFixed(3)}px)` : ''
      },
    })
  }, [])

  // Secreto: haz clic en el agujero negro varias veces.
  const onStageClick = (e) => {
    if (window.scrollY > 40) return
    if (e.target.closest('a, button, input')) return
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
    <section id="top" onClick={onStageClick} className="relative h-[220svh]" style={{ '--accent': '#FFB454' }}>
      <div ref={stage} className="sticky top-0 h-[100svh] min-h-[560px] overflow-hidden">
        <BlackHole pulseRef={pulse} className="absolute inset-0 size-full" />
        {/* viñeta inferior para que el título se lea sobre el disco */}
        <div className="hero-shade pointer-events-none absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-black via-black/70 to-transparent" />
        {bursts.map((b) => (
          <span key={b.id} className="pointer-events-none absolute" style={{ left: b.x, top: b.y }}>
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

        <div className="hero-content absolute inset-0">
          <div ref={fallRef} className="hero-fall flex h-full flex-col items-center justify-end px-4 pb-10 text-center sm:px-6 sm:pb-14">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-black/50 px-3 py-1.5 font-mono text-[10px] tracking-[0.25em] text-mute uppercase backdrop-blur sm:text-[11px]">
              <span className="text-amber">◉</span> {BRAND.name} <span className="text-white/20">//</span> <span className="sm:hidden">by {BRAND.owner}</span><span className="hidden sm:inline">{BRAND.role}</span>
            </p>
            <h1 className="font-display text-[10.5vw] leading-[0.95] font-extrabold tracking-[-0.02em] text-white uppercase sm:text-[7.4vw] lg:text-[5.7vw]">
              <span className="block">Si se puede imaginar,</span>
              <span className="text-accretion block">Kodexar lo programa.</span>
            </h1>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <a href="#cotizar" className="btn-horizon inline-flex items-center gap-2 rounded-xl px-6 py-3.5 font-semibold">
                Cotizar mi proyecto <ArrowRight className="size-4" />
              </a>
              <a href="#manifiesto" className="group inline-flex items-center gap-2 rounded-xl border border-line-strong bg-black/50 px-6 py-3.5 font-semibold text-white backdrop-blur transition hover:border-amber/60">
                <ArrowDown className="size-4 transition group-hover:translate-y-0.5" /> Caer al vacío
              </a>
            </div>
            <p className="mt-6 hidden font-mono text-[10px] tracking-[0.3em] text-mute sm:block">DESLIZA PARA CRUZAR EL HORIZONTE</p>
          </div>
        </div>
      </div>

      {secret && (
        <div role="status" className="fixed inset-x-4 bottom-6 z-50 mx-auto max-w-md animate-fade-up rounded-2xl border border-amber/40 bg-black/90 p-4 text-center font-mono text-xs leading-relaxed text-horizon shadow-[0_0_40px_-8px_#FFA94D] backdrop-blur">
          ✦ {SECRET}
        </div>
      )}
    </section>
  )
}

// ─────────────────────────────────────────────────────────────
//  ORIGEN: quién está detrás + panel interactivo de las 4 órbitas
// ─────────────────────────────────────────────────────────────
export function Presentation() {
  const [active, setActive] = useState(0)
  const tab = TABS[active]
  const Live = LIVE[tab.div.id]
  const panel = useRef(null)
  const live = useInView(panel)

  return (
    <Section id="origen" accent={tab.div.accent}>
      <Reveal className="max-w-4xl">
        <p className="mb-6 inline-flex items-center gap-2 font-mono text-xs tracking-widest text-amber">
          <span className="size-1.5 rounded-full bg-amber shadow-[0_0_12px_#FFA94D]" /> ORIGEN // QUIÉN ESTÁ DETRÁS
        </p>
        <p className="font-display text-2xl leading-snug font-medium text-zinc-300 sm:text-4xl sm:leading-tight">
          Soy <strong className="text-white">{BRAND.owner}</strong>, desarrollador y fundador de{' '}
          <strong className="text-accretion">{BRAND.name}</strong>. Creo páginas web de alta conversión, bots de Discord a medida y mods
          para cualquier videojuego, en cualquier lenguaje.
        </p>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-mute">
          Atención en Español, English &amp; Français. No te lo cuento: pruébalo aquí abajo.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#cotizar" className="btn-horizon inline-flex items-center gap-2 rounded-xl px-5 py-3 font-semibold">
            Cotizar mi proyecto <ArrowRight className="size-4" />
          </a>
          <a href="#web" className="inline-flex items-center gap-2 rounded-xl border border-line-strong bg-black/50 px-5 py-3 font-semibold text-white transition hover:border-amber/60">
            <Play className="size-4" /> Probar demos en vivo
          </a>
        </div>
        <p className="mt-4 font-mono text-xs text-mute">🇲🇽 {PRICING.paymentNote}</p>
      </Reveal>

      <Reveal delay={200}>
        <Panel ref={panel} className="mt-16 grid overflow-hidden lg:grid-cols-[320px_1fr]">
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
            <Live key={tab.div.id} active={live} />
          </div>
        </Panel>
      </Reveal>
    </Section>
  )
}

// ─────────────────────────────────────────────────────────────
//  CIFRAS MONUMENTALES con conteo al aparecer
// ─────────────────────────────────────────────────────────────
function CountUp({ value }) {
  const ref = useRef(null)
  const m = /^(\d+)(.*)$/.exec(value)
  const target = m ? Number(m[1]) : null
  const [n, setN] = useState(target === null ? value : 0)

  useEffect(() => {
    if (target === null) return
    const el = ref.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(target)
      return
    }
    let raf = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const step = (now) => {
        const p = Math.min(1, (now - t0) / 1400)
        setN(Math.round(target * (1 - Math.pow(1 - p, 4))))
        if (p < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }, { threshold: 0.4 })
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [target])

  return <span ref={ref} className="tabular-nums">{target === null ? value : `${n}${m[2]}`}</span>
}

export function Numbers() {
  return (
    <section className="relative px-4 py-28 sm:px-6 sm:py-40" aria-label="Lecturas del horizonte">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="mb-12 flex items-center gap-2 font-mono text-xs tracking-[0.25em] text-amber">
            <span className="size-1.5 rounded-full bg-amber shadow-[0_0_10px_#FFA94D]" /> LECTURAS DEL HORIZONTE
          </p>
        </Reveal>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-14 sm:gap-x-10 sm:gap-y-20">
          {STATS.map((s, i) => (
            <Reveal key={s.label} delay={i * 120} className="border-t border-line pt-6">
              <dd className="text-accretion font-display text-[clamp(3.4rem,15vw,12rem)] leading-none font-extrabold tracking-tight drop-shadow-[0_0_30px_rgba(255,150,60,0.35)] lg:text-[clamp(4rem,11vw,11.5rem)]">
                <CountUp value={s.value} />
              </dd>
              <dt className="mt-4 font-mono text-[11px] tracking-[0.2em] text-mute uppercase">{s.label}</dt>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  )
}
