import { useEffect, useState } from 'react'

// Progreso 0..1 de una sección mientras atraviesa la pantalla.
// start: posición (en alturas de pantalla) donde empieza a contar (1 = borde inferior).
export default function useScrollProgress(ref, { start = 0.85, length = 1 } = {}) {
  const [p, setP] = useState(0)
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const total = Math.max(1, (r.height - vh) * length + vh * start)
      const v = Math.min(1, Math.max(0, (vh * start - r.top) / total))
      setP((old) => (Math.abs(old - v) > 0.002 || v === 0 || v === 1 ? v : old))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [ref, start, length])
  return p
}
