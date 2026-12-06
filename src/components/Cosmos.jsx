import { useEffect, useRef } from 'react'
import { startDepth } from '../depth.js'

// Fondo fijo de toda la página: estrellas (dibujadas una sola vez), resplandor del
// horizonte que crece con la profundidad y una viñeta que se cierra al descender.
export default function Cosmos() {
  const ref = useRef(null)

  useEffect(() => {
    startDepth()
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let seed = 7
    const rand = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = window.innerWidth
      const h = window.innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      seed = 7
      const count = Math.round((w * h) / 2600)
      for (let i = 0; i < count; i++) {
        const x = rand() * w
        const y = rand() * h
        const big = rand() > 0.94
        const r = big ? 0.9 + rand() * 0.8 : 0.3 + rand() * 0.6
        const warm = rand()
        const a = 0.25 + rand() * (big ? 0.7 : 0.45)
        ctx.fillStyle = warm > 0.82 ? `rgba(255,190,120,${a})` : warm < 0.1 ? `rgba(170,190,255,${a})` : `rgba(255,246,232,${a})`
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
        if (big) {
          ctx.fillStyle = `rgba(255,220,170,${a * 0.12})`
          ctx.beginPath()
          ctx.arc(x, y, r * 4, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    draw()
    let t
    const onResize = () => {
      clearTimeout(t)
      t = setTimeout(draw, 150)
    }
    window.addEventListener('resize', onResize)
    return () => {
      clearTimeout(t)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <div className="cosmos" aria-hidden="true">
      <canvas ref={ref} style={{ opacity: 'calc(0.9 - var(--depth, 0) * 0.45)' }} />
      <div className="cosmos-horizon" />
      <div className="cosmos-vignette" />
    </div>
  )
}
