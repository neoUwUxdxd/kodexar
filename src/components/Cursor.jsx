import { useEffect, useRef, useState } from 'react'

// Cursor gravitacional: un anillo de luz que sigue al mouse con inercia,
// se estira con la velocidad y es atraído hacia botones y enlaces.
// Solo en computadoras con mouse; el cursor normal se conserva.
const INTERACTIVE = 'a, button, [role="tab"], [role="radio"], label, summary, select, input[type="range"]'
// Campos donde se escribe: ahí se esconde el anillo y queda la barra de texto normal.
const TEXT =
  'input:not([type="range"]):not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]), textarea, [contenteditable="true"]'

export default function Cursor() {
  const ring = useRef(null)
  const dot = useRef(null)
  const [enabled] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    if (!enabled) return
    // con el cursor propio activo se oculta la flecha del sistema (ver index.css)
    document.documentElement.classList.add('custom-cursor')
    const m = { x: -100, y: -100, seen: false }
    const pos = { x: -100, y: -100, size: 34, vx: 0, vy: 0, op: 0 }
    let target = null
    let rect = null // medida del elemento atraído (se vuelve a medir solo si algo cambió)
    let stale = true
    let overText = false
    let down = false
    let raf = 0
    // último valor escrito en el DOM: solo se escribe lo que cambió
    const out = { op: '', size: 0, tf: '', hot: '', dop: '', dtf: '' }

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const onMove = (e) => {
      m.x = e.clientX
      m.y = e.clientY
      m.seen = true
      const el = e.target instanceof Element ? e.target : null
      overText = !!el?.closest(TEXT)
      const t = overText ? null : el?.closest(INTERACTIVE) || null
      if (t !== target) {
        target = t
        stale = true
      }
      wake()
    }
    const onScroll = () => {
      stale = true
      if (target) wake()
    }
    const onLeave = () => {
      m.seen = false
      wake()
    }
    const onDown = () => {
      down = true
      wake()
    }
    const onUp = () => {
      down = false
      wake()
    }

    const tick = () => {
      raf = 0
      let tx = m.x
      let ty = m.y
      let size = 34
      if (target && target.isConnected) {
        if (stale || !rect) {
          rect = target.getBoundingClientRect()
          stale = false
        }
        const r = rect
        const cx = r.left + r.width / 2
        const cy = r.top + r.height / 2
        // atracción: el anillo cae un 35% hacia el centro del elemento
        tx = m.x + (cx - m.x) * 0.35
        ty = m.y + (cy - m.y) * 0.35
        size = Math.min(76, Math.max(46, Math.min(r.width, r.height) + 14))
      } else {
        rect = null
      }
      if (down) size *= 0.75
      const nx = pos.x + (tx - pos.x) * 0.2
      const ny = pos.y + (ty - pos.y) * 0.2
      pos.vx = nx - pos.x
      pos.vy = ny - pos.y
      pos.x = nx
      pos.y = ny
      pos.size += (size - pos.size) * 0.18
      const opT = m.seen && !overText ? 1 : 0
      pos.op += (opT - pos.op) * 0.15

      const speed = Math.hypot(pos.vx, pos.vy)
      const stretch = 1 + Math.min(speed / 40, 0.55)
      const angle = Math.atan2(pos.vy, pos.vx)
      const ringEl = ring.current
      if (ringEl) {
        const op = pos.op.toFixed(3)
        if (op !== out.op) ringEl.style.opacity = out.op = op
        // el tamaño cambia poco y casi nunca: solo se escribe si se nota (evita relayout)
        const sz = Math.round(pos.size * 4) / 4
        if (sz !== out.size) {
          out.size = sz
          ringEl.style.width = ringEl.style.height = `${sz}px`
        }
        const tf = `translate(${pos.x.toFixed(2)}px, ${pos.y.toFixed(2)}px) translate(-50%, -50%) rotate(${angle.toFixed(3)}rad) scale(${stretch.toFixed(4)}, ${(1 / stretch).toFixed(4)})`
        if (tf !== out.tf) ringEl.style.transform = out.tf = tf
        const hot = target ? '1' : ''
        if (hot !== out.hot) ringEl.dataset.hot = out.hot = hot
      }
      const dotEl = dot.current
      if (dotEl) {
        const dop = String(opT)
        if (dop !== out.dop) dotEl.style.opacity = out.dop = dop
        const dtf = `translate(${m.x}px, ${m.y}px) translate(-50%, -50%)`
        if (dtf !== out.dtf) dotEl.style.transform = out.dtf = dtf
      }
      // Se duerme cuando el anillo ya llegó a su lugar: cero trabajo con el mouse quieto.
      const settled =
        Math.abs(tx - pos.x) < 0.05 && Math.abs(ty - pos.y) < 0.05 && Math.abs(size - pos.size) < 0.05 && Math.abs(opT - pos.op) < 0.002
      if (!settled) raf = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    return () => {
      document.documentElement.classList.remove('custom-cursor')
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <>
      <div ref={ring} aria-hidden="true" className="cursor-ring" />
      <div ref={dot} aria-hidden="true" className="cursor-dot" />
    </>
  )
}
