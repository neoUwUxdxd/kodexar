import { useEffect, useState } from 'react'

// ¿Está el elemento (o casi) en pantalla? Sirve para pausar animaciones e
// intervalos que no se ven: el navegador deja de hacer trabajo inútil.
export default function useInView(ref, { margin = '200px' } = {}) {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: `${margin} 0px ${margin} 0px` })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, margin])
  return inView
}
