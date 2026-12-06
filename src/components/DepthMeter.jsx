import { useEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { getDepth, subscribeDepth } from '../depth.js'

const START_KM = 12400

// Dilatación del tiempo: mientras más cerca del horizonte, más lento corre tu reloj.
const timeFactor = (d) => Math.sqrt(1 - 0.93 * d)

function fmtClock(ms) {
  const d = new Date(ms)
  return [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':')
}

// Zumbido cósmico grave (apagado por defecto). Sube un poco con la profundidad.
function useDrone(on) {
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
    if (!on) return
    let lastGain = -1
    return subscribeDepth((depth) => {
      const a = audio.current
      const g = Math.round((0.05 + depth * 0.09) * 1000) / 1000
      if (!a || g === lastGain) return
      lastGain = g
      a.master.gain.setTargetAtTime(g, a.ctx.currentTime, 0.4)
    })
  }, [on])

  useEffect(() => () => audio.current?.ctx.close(), [])
}

export default function DepthMeter() {
  const [sound, setSound] = useState(false)
  const proper = useRef(Date.now())
  const dotRef = useRef(null)
  const kmRef = useRef(null)
  const clockRef = useRef(null)
  const factorRef = useRef(null)
  useDrone(sound)

  // Solo se ve en pantallas de 1440px o más: en las demás no hace ningún trabajo.
  // Todo se escribe directo en el DOM (sin re-renders de React en cada scroll).
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1440px)')
    let stop = () => {}
    const run = () => {
      stop()
      if (!mq.matches) return
      let last = performance.now()
      const shown = { km: '', clock: '', factor: '', hz: null }
      const paintDepth = (depth) => {
        if (dotRef.current) dotRef.current.style.transform = `translate(-50%, calc(-50% + ${(depth * 40).toFixed(3)}vh))`
        const atHorizon = depth > 0.995
        const km = atHorizon ? 'HORIZONTE' : `${Math.round(START_KM * Math.pow(1 - depth, 1.6)).toLocaleString('es-MX')} km`
        if (km !== shown.km && kmRef.current) kmRef.current.textContent = shown.km = km
        if (atHorizon !== shown.hz && kmRef.current) {
          shown.hz = atHorizon
          kmRef.current.classList.toggle('text-amber', atHorizon)
          kmRef.current.classList.toggle('text-horizon', !atHorizon)
        }
        const f = `×${timeFactor(depth).toFixed(2)}`
        if (f !== shown.factor && factorRef.current) factorRef.current.textContent = shown.factor = f
      }
      const unsub = subscribeDepth(paintDepth)
      const id = setInterval(() => {
        const now = performance.now()
        proper.current += (now - last) * timeFactor(getDepth())
        last = now
        const c = fmtClock(proper.current)
        if (c !== shown.clock && clockRef.current) clockRef.current.textContent = shown.clock = c
      }, 200)
      stop = () => {
        unsub()
        clearInterval(id)
        stop = () => {}
      }
    }
    run()
    mq.addEventListener('change', run)
    return () => {
      mq.removeEventListener('change', run)
      stop()
    }
  }, [])

  return (
    <>
      {/* Línea vertical de profundidad */}
      <div aria-hidden="true" className="depth-ui pointer-events-none fixed top-[42%] left-[78px] z-40 hidden h-[40vh] w-px -translate-y-1/2 min-[1440px]:block">
        <span className="absolute inset-0 bg-gradient-to-b from-white/10 via-amber/30 to-ember/60" />
        <span
          ref={dotRef}
          className="absolute top-0 left-1/2 size-2.5 rounded-full bg-horizon shadow-[0_0_14px_#FFB454]"
          style={{ transform: 'translate(-50%, -50%)' }}
        />
        <span className="absolute -top-6 left-1/2 -translate-x-1/2 font-mono text-[9px] tracking-widest text-mute">0</span>
        <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 font-mono text-[9px] tracking-widest text-ember">⊙</span>
      </div>

      {/* Instrumento: distancia al horizonte, tiempo local y sonido */}
      <div className="depth-ui fixed bottom-4 left-2 z-40 hidden w-[124px] rounded-xl border border-line bg-black/70 p-2 font-mono text-[9px] text-mute backdrop-blur-md min-[1440px]:block">
        <p>DIST. AL HORIZONTE</p>
        <p ref={kmRef} className="mt-0.5 text-sm font-bold text-horizon tabular-nums" aria-live="off">
          {`${START_KM.toLocaleString('es-MX')} km`}
        </p>
        <div className="mt-2 flex items-end justify-between border-t border-line pt-2">
          <div>
            <p className="tracking-wider">TIEMPO LOCAL</p>
            <p ref={clockRef} className="mt-0.5 text-xs text-white tabular-nums">
              {fmtClock(proper.current)}
            </p>
          </div>
          <p ref={factorRef} className="text-right tabular-nums" title="Dilatación del tiempo">
            ×1.00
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
