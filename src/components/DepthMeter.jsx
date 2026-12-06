import { useEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { getDepth, useDepth } from '../depth.js'

const START_KM = 12400

// Dilatación del tiempo: mientras más cerca del horizonte, más lento corre tu reloj.
const timeFactor = (d) => Math.sqrt(1 - 0.93 * d)

function fmtClock(ms) {
  const d = new Date(ms)
  return [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':')
}

// Zumbido cósmico grave (apagado por defecto). Sube un poco con la profundidad.
function useDrone(on, depth) {
  const audio = useRef(null)

  useEffect(() => {
    if (!on) {
      audio.current?.ctx.suspend()
      return
    }
    if (!audio.current) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return
      const ctx = new AC()
      const master = ctx.createGain()
      master.gain.value = 0
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 220
      filter.Q.value = 6
      filter.connect(master)
      master.connect(ctx.destination)
      ;[
        [41.2, 'sine', 0.7],
        [61.7, 'sine', 0.45],
        [82.4, 'triangle', 0.22],
        [123.5, 'triangle', 0.08],
      ].forEach(([f, type, g]) => {
        const o = ctx.createOscillator()
        const gain = ctx.createGain()
        o.type = type
        o.frequency.value = f
        o.detune.value = (Math.random() - 0.5) * 8
        gain.gain.value = g
        o.connect(gain).connect(filter)
        o.start()
      })
      // respiración lenta del filtro
      const lfo = ctx.createOscillator()
      const lfoGain = ctx.createGain()
      lfo.frequency.value = 0.07
      lfoGain.gain.value = 90
      lfo.connect(lfoGain).connect(filter.frequency)
      lfo.start()
      audio.current = { ctx, master }
    }
    audio.current.ctx.resume()
  }, [on])

  useEffect(() => {
    const a = audio.current
    if (!a || !on) return
    a.master.gain.setTargetAtTime(0.05 + depth * 0.09, a.ctx.currentTime, 0.4)
  }, [on, depth])

  useEffect(() => () => audio.current?.ctx.close(), [])
}

export default function DepthMeter() {
  const depth = useDepth()
  const [clock, setClock] = useState(() => Date.now())
  const [sound, setSound] = useState(false)
  const proper = useRef(Date.now())
  useDrone(sound, depth)

  useEffect(() => {
    let last = performance.now()
    const id = setInterval(() => {
      const now = performance.now()
      proper.current += (now - last) * timeFactor(getDepth())
      last = now
      setClock(proper.current)
    }, 200)
    return () => clearInterval(id)
  }, [])

  const km = Math.round(START_KM * Math.pow(1 - depth, 1.6))
  const atHorizon = depth > 0.995
  const factor = timeFactor(depth)

  return (
    <>
      {/* Línea vertical de profundidad */}
      <div aria-hidden="true" className="depth-ui pointer-events-none fixed top-[42%] left-[78px] z-40 hidden h-[40vh] w-px -translate-y-1/2 min-[1440px]:block">
        <span className="absolute inset-0 bg-gradient-to-b from-white/10 via-amber/30 to-ember/60" />
        <span
          className="absolute left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-horizon shadow-[0_0_14px_#FFB454]"
          style={{ top: `${depth * 100}%` }}
        />
        <span className="absolute -top-6 left-1/2 -translate-x-1/2 font-mono text-[9px] tracking-widest text-mute">0</span>
        <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 font-mono text-[9px] tracking-widest text-ember">⊙</span>
      </div>

      {/* Instrumento: distancia al horizonte, tiempo local y sonido */}
      <div className="depth-ui fixed bottom-4 left-2 z-40 hidden w-[124px] rounded-xl border border-line bg-black/70 p-2 font-mono text-[9px] text-mute backdrop-blur-md min-[1440px]:block">
        <p>DIST. AL HORIZONTE</p>
        <p className={`mt-0.5 text-sm font-bold tabular-nums ${atHorizon ? 'text-amber' : 'text-horizon'}`} aria-live="off">
          {atHorizon ? 'HORIZONTE' : `${km.toLocaleString('es-MX')} km`}
        </p>
        <div className="mt-2 flex items-end justify-between border-t border-line pt-2">
          <div>
            <p className="tracking-wider">TIEMPO LOCAL</p>
            <p className="mt-0.5 text-xs text-white tabular-nums">{fmtClock(clock)}</p>
          </div>
          <p className="text-right tabular-nums" title="Dilatación del tiempo">
            ×{factor.toFixed(2)}
          </p>
        </div>
        <button
          onClick={() => setSound((s) => !s)}
          aria-pressed={sound}
          aria-label="Sonido del vacío"
          className="mt-2 flex w-full items-center gap-1.5 rounded-lg border border-line px-2 py-1.5 text-left text-[9px] tracking-wider transition hover:border-amber/50 hover:text-white"
        >
          {sound ? <Volume2 className="size-3.5 text-amber" /> : <VolumeX className="size-3.5" />}
          {sound ? 'SONIDO ON' : 'SONIDO OFF'}
        </button>
      </div>
    </>
  )
}
