import { useEffect, useState } from 'react'
import { onScrollFrame } from './scroll.js'

// Profundidad del descenso: 0 = arriba de la página, 1 = en el horizonte (#cotizar).
// Se publica como variable CSS --depth SOLO en las capas que la usan
// (data-depth), no en <html>: así cambiarla no obliga a recalcular toda la página.

const listeners = new Set()
let depth = 0
let started = false

function read() {
  const target = document.getElementById('cotizar')
  const end = target ? target.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.35 : document.body.scrollHeight
  const d = Math.min(1, Math.max(0, window.scrollY / Math.max(end, 1)))
  if (Math.abs(d - depth) > 0.0005 || (d !== depth && (d === 0 || d === 1))) return d
  return undefined
}

function write(d) {
  depth = d
  const v = d.toFixed(4)
  document.querySelectorAll('[data-depth]').forEach((el) => el.style.setProperty('--depth', v))
  listeners.forEach((fn) => fn(d))
}

function start() {
  if (started || typeof window === 'undefined') return
  started = true
  onScrollFrame({ read, write })
}

export function getDepth() {
  return depth
}

// Suscripción sin React (para actualizar el DOM directo, sin re-renders).
export function subscribeDepth(fn) {
  start()
  listeners.add(fn)
  fn(depth)
  return () => listeners.delete(fn)
}

export function useDepth() {
  const [d, setD] = useState(depth)
  useEffect(() => subscribeDepth(setD), [])
  return d
}

export function startDepth() {
  start()
}
