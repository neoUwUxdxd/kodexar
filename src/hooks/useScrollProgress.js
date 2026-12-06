import { useEffect, useRef } from 'react'
import { onScrollFrame } from '../scroll.js'

// Progreso 0..1 de una sección mientras atraviesa la pantalla.
// start: posición (en alturas de pantalla) donde empieza a contar (1 = borde inferior).
// En vez de re-renderizar React en cada frame, llama a onChange(p): el componente
// escribe directo en el DOM lo continuo y solo usa estado para cambios discretos.
export default function useScrollProgress(ref, { start = 0.85, length = 1 } = {}, onChange) {
  const cb = useRef(onChange)
  cb.current = onChange
  useEffect(() => {
    let last = -1
    return onScrollFrame({
      read: () => {
        const el = ref.current
        if (!el) return undefined
        const r = el.getBoundingClientRect()
        const vh = window.innerHeight
        const total = Math.max(1, (r.height - vh) * length + vh * start)
        const v = Math.min(1, Math.max(0, (vh * start - r.top) / total))
        return Math.abs(last - v) > 0.0005 || (v !== last && (v === 0 || v === 1)) ? v : undefined
      },
      write: (v) => {
        last = v
        cb.current?.(v)
      },
    })
  }, [ref, start, length])
}
