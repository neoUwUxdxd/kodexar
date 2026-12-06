// ─────────────────────────────────────────────────────────────
//  Un solo "latido" por frame para todo lo que depende del scroll.
//  Primero se LEE todo (posiciones, medidas) y después se ESCRIBE todo
//  (variables CSS, estilos). Así el navegador nunca tiene que recalcular
//  el diseño a mitad de frame (layout thrashing) y el scroll va fluido.
// ─────────────────────────────────────────────────────────────

const subs = new Set()
let queued = false
let bound = false

function frame() {
  queued = false
  const writes = []
  subs.forEach((s) => {
    const w = s.read?.()
    if (w !== undefined) writes.push([s, w])
  })
  writes.forEach(([s, w]) => s.write?.(w))
}

export function requestScrollFrame() {
  if (queued) return
  queued = true
  requestAnimationFrame(frame)
}

function bind() {
  if (bound || typeof window === 'undefined') return
  bound = true
  window.addEventListener('scroll', requestScrollFrame, { passive: true })
  window.addEventListener('resize', requestScrollFrame)
}

// read(): mide y devuelve un valor (o undefined si no hay nada que escribir).
// write(valor): aplica el cambio. Se llama una vez al suscribirse.
export function onScrollFrame(sub) {
  bind()
  subs.add(sub)
  requestScrollFrame()
  return () => subs.delete(sub)
}
