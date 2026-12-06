import { useEffect, useRef, useState } from 'react'

// ─────────────────────────────────────────────────────────────
//  Agujero negro en WebGL (sin librerías): sombra, anillo de fotones,
//  disco de acreción con efecto Doppler, imagen lensada de la parte
//  trasera del disco y lente gravitacional sobre estrellas y sobre la
//  cuadrícula del espacio-tiempo. El cursor también tiene "masa".
// ─────────────────────────────────────────────────────────────

const VERT = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`

const FRAG = `
#ifdef GL_OES_standard_derivatives
#extension GL_OES_standard_derivatives : enable
#endif
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uRes;     // tamaño del canvas en px de render
uniform float uPx;     // px de render por px CSS
uniform float uTime;
uniform vec2 uC;       // centro del agujero (px CSS, y hacia arriba)
uniform float uS;      // radio de la sombra (px CSS)
uniform vec2 uM;       // cursor (px CSS, y hacia arriba)
uniform float uMm;     // "masa" del cursor 0..1
uniform float uPulse;  // radiación de Hawking 0..1

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

// 0 = borde frío (rojo profundo) · 1 = interior caliente (blanco cálido)
vec3 ramp(float t) {
  vec3 a = vec3(0.42, 0.07, 0.02);
  vec3 b = vec3(1.0, 0.52, 0.16);
  vec3 c = vec3(1.0, 0.92, 0.78);
  return t < 0.5 ? mix(a, b, t * 2.0) : mix(b, c, (t - 0.5) * 2.0);
}

const float INNER = 1.55;
const float OUTER = 3.6;

float disk(vec2 d, float rd, out float tcol) {
  float prof = smoothstep(INNER - 0.1, INNER + 0.25, rd) * (1.0 - smoothstep(OUTER * 0.5, OUTER, rd));
  prof *= pow(INNER / rd, 1.6);
  float w = 0.5 * pow(INNER / rd, 1.5);          // rotación kepleriana
  vec2 q = rot(uTime * w) * d;
  float n = fbm(q * 1.7 + vec2(0.0, rd * 1.3));
  float bands = 0.72 + 0.28 * sin(rd * 15.0 + n * 6.0);
  tcol = clamp((OUTER - rd) / (OUTER - INNER), 0.0, 1.0);
  return prof * (0.4 + 0.95 * n) * bands;
}

void main() {
  vec2 fc = gl_FragCoord.xy / uPx;
  vec2 p = (fc - uC) / uS;
  float r = length(p);

  // ── Lente gravitacional: posición de origen de la luz (β = θ - θE²/θ)
  vec2 b = p - p * 2.4 / max(r * r, 0.001);
  vec2 pm = (fc - uM) / uS;
  b -= pm * uMm * 0.07 / (dot(pm, pm) + 0.05);
  vec2 world = b * uS;

  // ── Cuadrícula del espacio-tiempo (48px, como el diseño original)
  vec2 g = world / 48.0;
  vec2 gd = abs(fract(g - 0.5) - 0.5);
#ifdef GL_OES_standard_derivatives
  vec2 fw = max(fwidth(g), vec2(0.0005));
  vec2 ln = 1.0 - smoothstep(vec2(0.0), fw * 1.2, gd);
  ln *= clamp(0.06 / max(fw.x, fw.y), 0.0, 1.0);
#else
  vec2 ln = 1.0 - smoothstep(vec2(0.0), vec2(0.03), gd);
#endif
  float grid = max(ln.x, ln.y) * (0.05 + 0.12 * exp(-r * 0.3)) * smoothstep(1.05, 1.4, r);

  // ── Estrellas (dos capas), deformadas por la lente
  float st = 0.0;
  for (int l = 0; l < 2; l++) {
    float cs = l == 0 ? 64.0 : 150.0;
    vec2 sp = world / cs;
    vec2 id = floor(sp);
    vec2 f = fract(sp) - 0.5;
    float h = hash(id + float(l) * 17.0);
    vec2 off = (vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5) * 0.7;
    float dd = length(f - off) * cs;
    float size = mix(0.5, l == 0 ? 1.1 : 1.8, hash(id + 1.3));
    float tw = 0.55 + 0.45 * sin(uTime * (0.8 + h * 2.5) + h * 40.0);
    st += step(0.7, h) * tw * exp(-dd * dd / (size * size));
  }

  vec3 bg = st * vec3(1.0, 0.95, 0.88) + grid * vec3(1.0, 0.8, 0.58);
  bg *= smoothstep(1.0, 1.04, r);

  // ── Imagen lensada de la parte trasera del disco (el arco sobre la sombra)
  float halo = 0.0;
  if (r > 1.0) {
    float hr = r - 1.0;
    float band = exp(-hr * 2.8) * smoothstep(0.0, 0.05, hr);
    float vert = 0.22 + 0.78 * abs(p.y) / r;
    float rdh = INNER + 0.05 + hr * 2.0;
    float tc;
    float e = disk(normalize(p) * rdh, rdh, tc);
    halo = band * vert * (0.3 + e * 1.5);
  }

  // ── Anillo de fotones
  float pr = exp(-pow((r - 1.015) / 0.013, 2.0)) * (1.0 + uPulse * 2.5);
  float glow = exp(-pow((r - 1.0) / 0.09, 2.0)) * 0.22;

  // ── Disco de acreción visto casi de canto
  float k = 0.17;
  vec2 d = vec2(p.x, p.y / k);
  float rd = length(d);
  float tcol;
  float di = disk(d, rd, tcol);
  if (r < 1.0 && p.y > 0.0) di = 0.0;            // la parte trasera queda tras la sombra
  float dop = -d.x / max(rd, 0.001);              // lado izquierdo se acerca → más brillante y azulado
  di *= 1.0 + 0.6 * dop;
  vec3 dcol = ramp(tcol);
  dcol = mix(dcol, vec3(0.78, 0.86, 1.0), clamp(dop, 0.0, 1.0) * 0.35);
  dcol = mix(dcol, vec3(0.75, 0.18, 0.05), clamp(-dop, 0.0, 1.0) * 0.3);

  vec3 col = bg;
  col += halo * ramp(0.78) * 1.1;
  col += (pr * 1.3 + glow) * vec3(1.0, 0.9, 0.74);
  col = col * (1.0 - clamp(di * 0.8, 0.0, 1.0)) + dcol * di * 1.6;
  col *= 1.0 + uPulse * 0.5;

  col = 1.0 - exp(-col * 1.3);
  gl_FragColor = vec4(col, 1.0);
}
`

function compile(gl, type, src) {
  const s = gl.createShader(type)
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn('[BlackHole]', gl.getShaderInfoLog(s))
    gl.deleteShader(s)
    return null
  }
  return s
}

// Dónde va el agujero según el ancho: a la derecha en escritorio, arriba al centro en celular/tablet.
export function holeGeometry(w, h) {
  if (w >= 1024) return { x: w * 0.76, y: Math.min(h * 0.48, 470), s: Math.min(w * 0.06, 96) }
  return { x: w * 0.5, y: 200, s: Math.max(46, Math.min(w * 0.14, 74)) }
}

export default function BlackHole({ pulseRef, className = '' }) {
  const canvasRef = useRef(null)
  const [fallback, setFallback] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!gl) {
      setFallback(true)
      return
    }
    gl.getExtension('OES_standard_derivatives')
    const vs = compile(gl, gl.VERTEX_SHADER, VERT)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
    const prog = gl.createProgram()
    if (!vs || !fs) {
      setFallback(true)
      return
    }
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setFallback(true)
      return
    }
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'a')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const u = Object.fromEntries(
      ['uRes', 'uPx', 'uTime', 'uC', 'uS', 'uM', 'uMm', 'uPulse'].map((n) => [n, gl.getUniformLocation(prog, n)]),
    )

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(pointer: coarse)').matches
    let quality = Math.min(window.devicePixelRatio || 1, coarse ? 1 : 1.25)
    let cssW = 0
    let cssH = 0
    let geom = holeGeometry(1, 1)
    const mouse = { x: -9999, y: -9999, mass: 0, target: 0 }

    const resize = () => {
      const r = canvas.getBoundingClientRect()
      cssW = r.width
      cssH = r.height
      canvas.width = Math.max(1, Math.round(cssW * quality))
      canvas.height = Math.max(1, Math.round(cssH * quality))
      gl.viewport(0, 0, canvas.width, canvas.height)
      geom = holeGeometry(cssW, cssH)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      mouse.x = e.clientX - r.left
      mouse.y = r.bottom - e.clientY
      mouse.target = e.clientY > r.top && e.clientY < r.bottom ? 1 : 0
    }
    const onLeave = () => { mouse.target = 0 }
    if (!coarse) {
      window.addEventListener('pointermove', onMove, { passive: true })
      document.addEventListener('pointerleave', onLeave)
    }

    let raf = 0
    let visible = true
    let last = performance.now()
    let t = 14 // arranca con el disco ya "girando"
    const samples = []

    const draw = (now) => {
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      t += dt
      mouse.mass += (mouse.target - mouse.mass) * Math.min(dt * 4, 1)
      if (pulseRef) pulseRef.current = Math.max(0, (pulseRef.current || 0) - dt * 1.6)

      gl.uniform2f(u.uRes, canvas.width, canvas.height)
      gl.uniform1f(u.uPx, quality)
      gl.uniform1f(u.uTime, t)
      gl.uniform2f(u.uC, geom.x, cssH - geom.y)
      gl.uniform1f(u.uS, geom.s)
      gl.uniform2f(u.uM, mouse.x, mouse.y)
      gl.uniform1f(u.uMm, mouse.mass)
      gl.uniform1f(u.uPulse, pulseRef?.current || 0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      // Calidad adaptable: si el equipo va lento, se dibuja a menor resolución.
      if (samples.length < 90) {
        samples.push(dt)
        if (samples.length === 90) {
          const avg = samples.slice(30).reduce((a, b) => a + b, 0) / 60
          if (avg > 0.026 && quality > 0.5) {
            quality = Math.max(0.5, quality * 0.6)
            resize()
          }
        }
      }
      if (visible && !document.hidden) raf = requestAnimationFrame(draw)
    }

    const start = () => {
      cancelAnimationFrame(raf)
      last = performance.now()
      raf = requestAnimationFrame(draw)
    }

    let io
    if (reduced) {
      requestAnimationFrame(draw) // un solo cuadro, imagen fija
      visible = false
    } else {
      io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting
        if (visible) start()
      })
      io.observe(canvas)
    }
    const onVis = () => { if (!document.hidden && visible) start() }
    document.addEventListener('visibilitychange', onVis)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io?.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [pulseRef])

  if (fallback) return <BlackHoleFallback className={className} />
  return <canvas ref={canvasRef} aria-hidden="true" className={className} />
}

// Versión sin WebGL: el mismo agujero negro con degradados CSS.
function BlackHoleFallback({ className }) {
  const ref = useRef(null)
  const [g, setG] = useState(null)
  useEffect(() => {
    const el = ref.current
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect()
      setG(holeGeometry(r.width, r.height))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={ref} aria-hidden="true" className={`${className} overflow-hidden bg-obsidian`}>
      {g && (
        <div className="absolute" style={{ left: g.x, top: g.y }}>
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ width: g.s * 7.2, height: g.s * 1.3, background: 'radial-gradient(closest-side, #ffe8c2, #ffa94d 35%, #c2410c 70%, transparent)' }}
          />
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ width: g.s * 3.4, height: g.s * 3.4, background: 'radial-gradient(closest-side, #000 58%, #ffe8c2 60%, #ffa94d 68%, rgba(194,65,12,.4) 80%, transparent)' }}
          />
        </div>
      )}
    </div>
  )
}
