import { useEffect, useState } from 'react'

// Profundidad del descenso: 0 = arriba de la página, 1 = en el horizonte (#cotizar).
// Se publica como variable CSS --depth en <html> y como hook para React.

const listeners = new Set()
let depth = 0
let started = false

function measure() {
  const target = document.getElementById('cotizar')
  const end = target ? target.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.35 : document.body.scrollHeight
  const d = Math.min(1, Math.max(0, window.scrollY / Math.max(end, 1)))
  if (Math.abs(d - depth) > 0.0005 || d === 0 || d === 1) {
    depth = d
    document.documentElement.style.setProperty('--depth', d.toFixed(4))
    listeners.forEach((fn) => fn(d))
  }
}

function start() {
  if (started || typeof window === 'undefined') return
  started = true
  let queued = false
  const onScroll = () => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => {
      queued = false
      measure()
    })
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
  measure()
}

export function getDepth() {
  return depth
}

export function useDepth() {
  const [d, setD] = useState(depth)
  useEffect(() => {
    start()
    listeners.add(setD)
    setD(depth)
    return () => listeners.delete(setD)
  }, [])
  return d
}

export function startDepth() {
  start()
}
