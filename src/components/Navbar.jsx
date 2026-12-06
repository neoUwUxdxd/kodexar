import { useEffect, useState } from 'react'
import { BRAND } from '../config.js'
import { useCurrency } from '../currency.jsx'

const LINKS = [
  { href: '#web', label: 'Web' },
  { href: '#bots', label: 'Bots' },
  { href: '#mods', label: 'Mods' },
  { href: '#lenguajes', label: 'Lenguajes' },
]

export function Logo({ compact = false }) {
  return (
    <a href="#top" className="group flex items-center gap-2.5" aria-label="KODEXAR inicio">
      <span className="relative grid size-8 place-items-center rounded-lg border border-line-strong bg-black">
        <svg viewBox="0 0 64 64" className="size-6" aria-hidden="true">
          <path d="M20 16v32M20 32l16-16M26 27l12 21" stroke="#FFE8C2" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* mini agujero negro: sombra con anillo de fotones */}
          <ellipse cx="46" cy="45" rx="13" ry="3" fill="none" stroke="#FFA94D" strokeOpacity=".8" strokeWidth="2" />
          <circle cx="46" cy="45" r="6.5" fill="#000" stroke="#FFE8C2" strokeWidth="2" />
        </svg>
      </span>
      <span className="leading-none">
        <span className="block font-display text-[15px] font-bold tracking-[0.18em] text-white">{BRAND.name}</span>
        {!compact && <span className="block font-mono text-[10px] text-mute">by {BRAND.owner}</span>}
      </span>
    </a>
  )
}

export default function Navbar() {
  const { currency, setCurrency } = useCurrency()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    let last = null
    const onScroll = () => {
      const v = window.scrollY > 24
      if (v !== last) setScrolled((last = v))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-4">
      <nav
        className={`relative mx-auto flex max-w-6xl items-center justify-between gap-2 px-2 py-2 transition duration-500 sm:gap-3 sm:px-4 ${
          scrolled ? 'rounded-2xl bg-black/75 shadow-2xl shadow-black/60 backdrop-blur-xl' : 'bg-transparent'
        }`}
      >
        {/* línea fina de luz */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-6 bottom-0 h-px transition-opacity duration-500 ${scrolled ? 'opacity-100' : 'opacity-60'}`}
          style={{ background: 'linear-gradient(90deg, transparent, rgba(255,180,84,.55) 30%, rgba(255,232,194,.9) 50%, rgba(255,180,84,.55) 70%, transparent)' }}
        />
        <Logo />

        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="rounded-lg px-3 py-1.5 text-sm text-mute transition hover:bg-white/5 hover:text-white">
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-2 rounded-full border border-amber/25 bg-amber/[0.07] px-3 py-1 font-mono text-[11px] tracking-wide text-horizon md:inline-flex">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-amber opacity-50 [animation-duration:2.4s]" />
              <span className="relative inline-flex size-2 rounded-full bg-amber" />
            </span>
            Señal activa · {BRAND.owner} disponible
          </span>

          <div role="group" aria-label="Moneda" className="flex rounded-xl border border-line bg-black/60 p-0.5 font-mono text-xs">
            {[
              { id: 'MXN', flag: '🇲🇽' },
              { id: 'USD', flag: '🇺🇸' },
            ].map((c) => (
              <button
                key={c.id}
                onClick={() => setCurrency(c.id)}
                aria-pressed={currency === c.id}
                className={`rounded-lg px-2.5 py-1.5 transition ${
                  currency === c.id ? 'bg-horizon text-obsidian' : 'text-mute hover:text-white'
                }`}
              >
                <span className="hidden min-[400px]:inline">{c.flag} </span>{c.id}
              </button>
            ))}
          </div>

          <a
            href="#cotizar"
            className="btn-horizon rounded-xl px-3 py-2 text-sm font-semibold sm:px-3.5"
          >
            Cotizar
          </a>
        </div>
      </nav>
    </header>
  )
}
