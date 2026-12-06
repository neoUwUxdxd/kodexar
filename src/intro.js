// ─────────────────────────────────────────────────────────────
//  Animación de inicio: tiempos compartidos entre el overlay (Intro.jsx)
//  y el shader del agujero negro (BlackHole.jsx).
//  Se reproduce una vez por visita (sessionStorage) y nunca con
//  "reducir movimiento" o si la página se abre en una sección (#cotizar).
// ─────────────────────────────────────────────────────────────

const KEY = 'kdx:intro-seen'

export const INTRO = {
  total: 4700, // fin de la animación
  reveal: 3500, // aparece la página
  camera: 2900, // la cámara se aleja hacia la posición final
}

function decide() {
  if (typeof window === 'undefined') return false
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    if (window.location.hash && window.location.hash !== '#top') return false
    if (sessionStorage.getItem(KEY)) return false
    return true
  } catch {
    return false
  }
}

export const introWillPlay = decide()

// Se marca antes de que React pinte, para que el contenido no "parpadee".
if (introWillPlay) document.documentElement.setAttribute('data-intro', '')

let start = null
let done = !introWillPlay

export function introStart(now = performance.now()) {
  if (start === null) start = now
}

// Milisegundos desde que empezó la intro (Infinity si no hay intro o ya terminó).
export function introElapsed(now = performance.now()) {
  if (done) return Infinity
  if (start === null) return 0
  return now - start
}

// Saltar: brinca directo al movimiento final de cámara.
export function introSkip() {
  if (done || start === null) return
  const now = performance.now()
  if (now - start < INTRO.camera) start = now - INTRO.camera
}

export function introReveal() {
  document.documentElement.removeAttribute('data-intro')
}

export function introFinish() {
  done = true
  introReveal()
  try {
    sessionStorage.setItem(KEY, '1')
  } catch {
    /* almacenamiento no disponible */
  }
}

export function introDone() {
  return done
}
