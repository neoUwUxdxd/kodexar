import { useEffect, useRef, useState } from 'react'

// Texto que se "descifra": símbolos al azar que se ordenan hasta formar el texto real.
// Cada letra conserva su ancho real (la letra verdadera queda invisible debajo), así no salta el diseño.
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@$<>/{}=+*'

export default function DecodeText({ text, className = '', duration = 1100 }) {
  const ref = useRef(null)
  const [state, setState] = useState({ t: -1, seed: 0 })

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setState({ t: 2, seed: 0 })
      return
    }
    let raf = 0
    let last = 0
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        const t0 = performance.now()
        const step = (now) => {
          if (now - last > 45) {
            last = now
            setState({ t: (now - t0) / duration, seed: Math.random() })
          }
          if (now - t0 < duration * 1.1) raf = requestAnimationFrame(step)
          else setState({ t: 2, seed: 0 })
        }
        raf = requestAnimationFrame(step)
      },
      { threshold: 0.3 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [duration])

  const chars = [...text]
  const n = chars.length
  let k = 0
  return (
    <span ref={ref} className={className} aria-label={text}>
      {text.split(' ').map((word, wi, arr) => (
        <span key={wi} aria-hidden="true" className="inline-block whitespace-nowrap">
          {[...word].map((ch, ci) => {
            const i = k++
            // cada letra se resuelve en su momento, de izquierda a derecha con algo de azar
            const at = (i / n) * 0.75 + ((i * 7919) % 13) / 13 * 0.2
            const solved = state.t >= at || state.t > 1.5
            const hidden = state.t < 0
            const g = GLYPHS[Math.floor((state.seed * 997 + i * 31) % GLYPHS.length)]
            return (
              <span key={ci} className="relative inline-block">
                <span className={solved ? '' : 'invisible'}>{ch}</span>
                {!solved && !hidden && <span className="absolute inset-0 text-center text-amber/80">{g}</span>}
              </span>
            )
          })}
          {wi < arr.length - 1 && (k++, ' ')}
        </span>
      ))}
    </span>
  )
}
