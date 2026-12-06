import { Mail } from 'lucide-react'
import { BRAND, PRICING } from './config.js'
import { CurrencyProvider } from './currency.jsx'
import Navbar, { Logo } from './components/Navbar.jsx'
import Hero, { Numbers, Presentation } from './components/Hero.jsx'
import Manifesto from './components/Manifesto.jsx'
import Marquee from './components/Marquee.jsx'
import Process from './components/Process.jsx'
import Signature from './components/Signature.jsx'
import Cursor from './components/Cursor.jsx'
import WebShowcase from './components/WebShowcase.jsx'
import DiscordSim from './components/DiscordSim.jsx'
import ModsLab from './components/ModsLab.jsx'
import PolyglotMatrix from './components/PolyglotMatrix.jsx'
import Checkout from './components/Checkout.jsx'
import { Reveal } from './components/ui.jsx'
import Cosmos from './components/Cosmos.jsx'
import DepthMeter from './components/DepthMeter.jsx'
import Intro from './components/Intro.jsx'

function Footer() {
  return (
    <footer className="relative px-4 pt-16 pb-12 sm:px-6">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(255,180,84,.5), rgba(255,232,194,.9), rgba(255,180,84,.5), transparent)' }}
      />
      <Reveal className="mx-auto max-w-6xl">
        <p className="mb-3 flex items-center gap-2 font-mono text-[11px] tracking-[0.25em] text-amber/80">
          <span className="size-1.5 rounded-full bg-amber shadow-[0_0_10px_#FFA94D]" /> MÁS ALLÁ DEL HORIZONTE
        </p>
        <p className="max-w-2xl font-display text-2xl leading-snug font-semibold text-white sm:text-3xl">
          Nada escapa de un agujero negro. <span className="text-accretion">Excepto tu proyecto terminado.</span>
        </p>
        <div className="mt-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <Logo />
            <p className="mt-3 max-w-sm text-sm text-mute">{BRAND.tagline}. Web, bots, mods y software en cualquier lenguaje.</p>
          </div>
          <div className="space-y-2 text-sm md:text-right">
            <a href={`mailto:${BRAND.email}`} className="inline-flex items-center gap-2 font-mono text-white hover:text-amber">
              <Mail className="size-4" /> {BRAND.email}
            </a>
            <p className="font-mono text-xs text-mute">🇲🇽 {PRICING.paymentNote}</p>
            <p className="font-mono text-xs text-mute">Coordenadas: México · Tierra · Vía Láctea</p>
            <p className="font-mono text-xs text-mute">© {new Date().getFullYear()} {BRAND.name} · {BRAND.owner}</p>
          </div>
        </div>
      </Reveal>
    </footer>
  )
}

export default function App() {
  return (
    <CurrencyProvider>
      <Cosmos />
      <Intro />
      <Navbar />
      <DepthMeter />
      <Cursor />
      <main>
        <Hero />
        <Manifesto />
        <Presentation />
        <Numbers />
        <WebShowcase />
        <DiscordSim />
        <ModsLab />
        <Marquee />
        <PolyglotMatrix />
        <Process />
        <Checkout />
        <Signature />
      </main>
      <Footer />
    </CurrencyProvider>
  )
}
