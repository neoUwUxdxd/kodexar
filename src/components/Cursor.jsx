import { useEffect, useRef, useState } from 'react'

// Cursor gravitacional: un anillo de luz que sigue al mouse con inercia,
// se estira con la velocidad y es atraído hacia botones y enlaces.
// Solo en computadoras con mouse; el cursor normal se conserva.
const INTERACTIVE = 'a, button, [role="tab"], [role="radio"], label, summary, select'
const TEXT = 'input, textarea, [contenteditable="true"]'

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
    const m = { x: -100, y: -100, seen: false }
    const pos = { x: -100, y: -100, size: 34, vx: 0, vy: 0, op: 0 }
    let target = null
    let overText = false
    let down = false
    let raf = 0

    const onMove = (e) => {
      m.x = e.clientX
      m.y = e.clientY
      m.seen = true
      const el = e.target instanceof Element ? e.target : null
      overText = !!el?.closest(TEXT)
      target = overText ? null : el?.closest(INTERACTIVE) || null
    }
    const onLeave = () => {
      m.seen = false
    }
    const onDown = () => {
      down = true
    }
    const onUp = () => {
      down = false
    }

    const tick = () => {
      let tx = m.x
      let ty = m.y
      let size = 34
      if (target && target.isConnected) {
        const r = target.getBoundingClientRect()
        const cx = r.left + r.width / 2
        const cy = r.top + r.height / 2
        // atracción: el anillo cae un 35% hacia el centro del elemento
        tx = m.x + (cx - m.x) * 0.35
        ty = m.y + (cy - m.y) * 0.35
        size = Math.min(76, Math.max(46, Math.min(r.width, r.height) + 14))
      }
      if (down) size *= 0.75
      const nx = pos.x + (tx - pos.x) * 0.2
      const ny = pos.y + (ty - pos.y) * 0.2
      pos.vx = nx - pos.x
      pos.vy = ny - pos.y
      pos.x = nx
      pos.y = ny
      pos.size += (size - pos.size) * 0.18
      pos.op += ((m.seen && !overText ? 1 : 0) - pos.op) * 0.15

      const speed = Math.hypot(pos.vx, pos.vy)
      const stretch = 1 + Math.min(speed / 40, 0.55)
      const angle = Math.atan2(pos.vy, pos.vx)
      if (ring.current) {
        ring.current.style.opacity = pos.op.toFixed(3)
        ring.current.style.width = ring.current.style.height = `${pos.size}px`
        ring.current.style.transform = `translate(${pos.x}px, ${pos.y}px) translate(-50%, -50%) rotate(${angle}rad) scale(${stretch}, ${1 / stretch})`
        ring.current.dataset.hot = target ? '1' : ''
      }
      if (dot.current) {
        dot.current.style.opacity = (m.seen && !overText ? 1 : 0).toString()
        dot.current.style.transform = `translate(${m.x}px, ${m.y}px) translate(-50%, -50%)`
      }
      raf = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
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
