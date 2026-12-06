import { useEffect, useState } from 'react'
import { BRAND } from '../config.js'
import { INTRO, introElapsed, introFinish, introReveal, introSkip, introStart, introWillPlay } from '../intro.js'

// Animación de inicio. El agujero negro real de la portada hace la secuencia
// (ver BlackHole.jsx); aquí solo van la cortina negra inicial, el nombre, la
// frase y el botón para saltar.
export default function Intro() {
  const [show, setShow] = useState(introWillPlay)
  const [skipped, setSkipped] = useState(false)

  useEffect(() => {
    if (!show) return
    introStart()
    let revealed = false
    let raf = 0
    const tick = () => {
      const e = introElapsed()
      if (!revealed && e >= INTRO.reveal) {
        revealed = true
        introReveal()
      }
      if (e >= INTRO.total) {
        introFinish()
        setShow(false)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    const skip = () => {
      introSkip()
      setSkipped(true)
    }
    const onKey = (e) => {
      if (['Escape', 'Enter', ' ', 'ArrowDown', 'PageDown'].includes(e.key)) skip()
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', skip)
    window.addEventListener('wheel', skip, { passive: true })
    window.addEventListener('touchmove', skip, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', skip)
      window.removeEventListener('wheel', skip)
      window.removeEventListener('touchmove', skip)
    }
  }, [show])

  if (!show) return null

  const skip = () => {
    introSkip()
    setSkipped(true)
  }

  return (
    <div className="intro pointer-events-none fixed inset-0 z-[70] select-none">
      {/* cortina negra mientras despierta el WebGL */}
      <div aria-hidden="true" className="absolute inset-0 bg-black" style={{ animation: 'intro-curtain 0.9s ease-out both' }} />

      {!skipped && (
        <div aria-hidden="true" className="intro-title absolute inset-x-0 text-center" style={{ animation: `intro-out 0.6s ease-in ${INTRO.camera - 150}ms both` }}>
          <p className="font-display text-3xl font-bold tracking-[0.32em] text-horizon sm:text-5xl" aria-label={BRAND.name}>
            {BRAND.name.split('').map((ch, i) => (
              <span key={i} className="inline-block" style={{ animation: `intro-letter 1s cubic-bezier(.16,1,.3,1) ${1900 + i * 70}ms both` }}>
                {ch}
              </span>
            ))}
          </p>
          <p className="mx-auto mt-4 max-w-xs px-6 font-mono text-[10px] leading-relaxed tracking-[0.3em] text-mute sm:max-w-none sm:text-xs" style={{ animation: 'intro-fade 1s ease-out 2350ms both' }}>
            TODO LO QUE CAE AQUÍ, SALE CONVERTIDO EN CÓDIGO
          </p>
        </div>
      )}

      {!skipped && (
        <button
          onClick={skip}
          className="pointer-events-auto absolute right-5 bottom-5 rounded-full border border-line-strong bg-black/60 px-4 py-2 font-mono text-[11px] tracking-widest text-mute backdrop-blur transition hover:border-amber/50 hover:text-white"
          style={{ animation: 'intro-fade 0.6s ease-out 500ms both' }}
        >
          SALTAR INTRO ↵
        </button>
      )}
    </div>
  )
}
