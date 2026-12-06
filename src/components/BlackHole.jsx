import { useEffect, useRef, useState } from 'react'
import { INTRO, introDone, introElapsed, introFinish } from '../intro.js'

// ─────────────────────────────────────────────────────────────
//  Agujero negro cinematográfico en WebGL (sin librerías):
//  · sombra + doble anillo de fotones
//  · disco de acreción con filamentos de plasma (ruido 3D sin costuras)
//    que giran de forma kepleriana, con efecto Doppler (un lado más
//    brillante y azulado, el otro rojo profundo)
//  · imagen lensada de la parte trasera del disco (el arco sobre la sombra)
//  · lente gravitacional sobre estrellas y sobre la cuadrícula del espacio-tiempo
//  · resplandor, destello horizontal de lente anamórfica, grano de película
//    y tonemapping ACES. El cursor también tiene "masa".
//  · secuencia de encendido para la animación de inicio (ver intro.js)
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

uniform float uPx;     // px de render por px CSS
uniform float uTime;   // tiempo del disco (se acelera durante la intro)
uniform float uClock;  // tiempo real (grano, parpadeo)
uniform vec2 uC;       // centro del agujero (px CSS, y hacia arriba)
uniform float uS;      // radio de la sombra (px CSS)
uniform vec2 uM;       // cursor
uniform float uMm;     // "masa" del cursor 0..1
uniform float uPulse;  // radiación de Hawking 0..1
uniform float uLens;   // fuerza de la lente 0..1     (intro)
uniform float uDisk;   // brillo del disco 0..1       (intro)
uniform float uFlash;  // destello de encendido 0..1  (intro)
uniform float uStars;  // estrellas 0..1              (intro)
uniform float uZoom;   // acercamiento de cámara      (intro)

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
// Ruido de valor 3D. Mismo hash de siempre (fract(x·y·z·(x+y+z)) por esquina),
// pero las 8 esquinas se calculan juntas: cada eje se prepara una sola vez
// y los productos se comparten (mismo resultado, ~40% menos operaciones).
float noise3(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  vec3 a = fract(i * 0.3183099 + 0.1) * 17.0;                 // esquina 0 por eje
  vec3 b = fract((i + 1.0) * 0.3183099 + 0.1) * 17.0;         // esquina 1 por eje
  vec4 xy = vec4(a.x, b.x, a.x, b.x) * vec4(a.y, a.y, b.y, b.y);
  vec4 sxy = vec4(a.x, b.x, a.x, b.x) + vec4(a.y, a.y, b.y, b.y);
  vec4 h0 = fract(xy * a.z * (sxy + a.z));                     // z = 0: (000)(100)(010)(110)
  vec4 h1 = fract(xy * b.z * (sxy + b.z));                     // z = 1
  vec4 hz = mix(h0, h1, f.z);
  vec2 hy = mix(hz.xy, hz.zw, f.y);
  return mix(hy.x, hy.y, f.x);
}
float fbm3(vec3 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise3(p); p = p * 2.02 + vec3(3.1, 1.7, 5.3); a *= 0.5; }
  return v;
}
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

// 0 = borde frío (rojo profundo) → 1 = interior caliente (blanco cálido)
vec3 ramp(float t) {
  vec3 c0 = vec3(0.32, 0.05, 0.01);
  vec3 c1 = vec3(1.0, 0.40, 0.09);
  vec3 c2 = vec3(1.0, 0.74, 0.40);
  vec3 c3 = vec3(1.0, 0.95, 0.86);
  if (t < 0.35) return mix(c0, c1, t / 0.35);
  if (t < 0.7) return mix(c1, c2, (t - 0.35) / 0.35);
  return mix(c2, c3, (t - 0.7) / 0.3);
}

const float INNER = 1.5;
const float OUTER = 4.2;

// Emisión del disco en coordenadas del plano del disco (d) a radio rd.
vec3 diskEmit(vec2 d, float rd) {
  if (rd < INNER - 0.15 || rd > OUTER) return vec3(0.0);
  float prof = smoothstep(INNER - 0.12, INNER + 0.2, rd) * (1.0 - smoothstep(OUTER * 0.42, OUTER, rd));
  prof *= pow(INNER / rd, 1.25);
  // rotación kepleriana: el interior gira más rápido que el exterior
  float th = atan(d.y, d.x) - uTime * 0.85 * pow(INNER / rd, 1.5);
  vec2 cs = vec2(cos(th), sin(th));
  float n1 = fbm3(vec3(cs * 1.3, rd * 2.6));            // nubes de plasma
  float n2 = noise3(vec3(cs * 3.5, rd * 12.0 + 4.0));   // filamentos finos
  float dens = prof * (0.22 + 1.5 * n1 * n1) * (0.6 + 0.7 * n2);
  float tcol = clamp((OUTER - rd) / (OUTER - INNER), 0.0, 1.0);
  float dop = -d.x / rd;                                 // izquierda se acerca
  float beam = pow(1.0 + 0.42 * dop, 2.6);
  vec3 c = ramp(tcol * 0.85 + 0.15 * n1);
  c = mix(c, vec3(0.82, 0.88, 1.0), clamp(dop, 0.0, 1.0) * 0.32 * tcol);
  c = mix(c, vec3(0.55, 0.1, 0.03), clamp(-dop, 0.0, 1.0) * 0.38);
  return c * dens * beam;
}

void main() {
  vec2 fc = gl_FragCoord.xy / uPx;
  float roll = -0.12;                                    // ligera inclinación de cámara
  vec2 p = rot(roll) * ((fc - uC) / uS);
  float r = length(p);

  // ── Lente gravitacional: de dónde viene la luz (β = θ - θE²/θ)
  vec2 b = p - p * (2.6 * uLens) / max(r * r, 0.001);
  vec2 pm = rot(roll) * ((fc - uM) / uS);
  b -= pm * uMm * 0.07 / (dot(pm, pm) + 0.05);
  vec2 world = rot(-roll) * b * uS * uZoom;

  // ── Cuadrícula del espacio-tiempo (48px)
  vec2 g = world / 48.0;
  vec2 gd = abs(fract(g - 0.5) - 0.5);
#ifdef GL_OES_standard_derivatives
  vec2 fw = max(fwidth(g), vec2(0.0005));
  vec2 ln = 1.0 - smoothstep(vec2(0.0), fw * 1.2, gd);
  ln *= clamp(0.06 / max(fw.x, fw.y), 0.0, 1.0);
#else
  vec2 ln = 1.0 - smoothstep(vec2(0.0), vec2(0.03), gd);
#endif
  float grid = max(ln.x, ln.y) * (0.04 + 0.1 * exp(-r * 0.3)) * smoothstep(1.05, 1.4, r);

  // ── Estrellas (tres capas) deformadas por la lente
  vec3 st = vec3(0.0);
  for (int l = 0; l < 3; l++) {
    float cs = l == 0 ? 52.0 : (l == 1 ? 110.0 : 240.0);
    vec2 sp = world / cs;
    vec2 id = floor(sp);
    vec2 f = fract(sp) - 0.5;
    float h = hash(id + float(l) * 17.0);
    if (h < 0.72) continue;                              // celda sin estrella
    vec2 off = (vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5) * 0.7;
    float dd = length(f - off) * cs;
    float size = mix(0.45, l == 2 ? 2.2 : 1.2, hash(id + 1.3));
    float e = dd * dd / (size * size);
    if (e > 24.0) continue;                              // lejos de la estrella: aporta < 1e-10
    float tw = 0.55 + 0.45 * sin(uClock * (0.8 + h * 2.5) + h * 40.0);
    float hue = hash(id + 9.1);
    vec3 sc = hue > 0.85 ? vec3(1.0, 0.72, 0.45) : (hue < 0.15 ? vec3(0.7, 0.8, 1.0) : vec3(1.0, 0.96, 0.9));
    st += sc * tw * exp(-e);
  }
  vec3 bg = (st + grid * vec3(1.0, 0.8, 0.58)) * uStars * smoothstep(1.0, 1.03, r);

  // ── Arco lensado: la parte trasera del disco doblada sobre la sombra
  vec3 halo = vec3(0.0);
  if (r > 1.0 && r < 2.13 && uDisk > 0.0) {             // fuera de ese anillo el disco no emite
    float hr = r - 1.0;
    float band = smoothstep(0.0, 0.035, hr) * exp(-hr * 3.2);
    float w = 0.12 + 0.88 * pow(abs(p.y) / r, 1.3);
    if (p.y < 0.0) w *= 0.5;                            // imagen inferior, más tenue
    float rdh = INNER + hr * 2.4;
    vec2 dh = normalize(p) * rdh;
    dh.y = abs(dh.y);
    halo = diskEmit(dh, rdh) * band * w * 2.1;
  }

  // ── Doble anillo de fotones (más brillante del lado que se acerca)
  float side = 1.0 + 0.35 * (-p.x / max(r, 0.001));
  float ring = exp(-pow((r - 1.02) / 0.012, 2.0)) + 0.9 * exp(-pow((r - 1.005) / 0.004, 2.0));
  ring *= side * (1.0 + uPulse * 2.5);
  float ringGlow = step(1.0, r) * exp(-(r - 1.0) * 5.0) * 0.16 * side;

  // ── Disco de acreción visto casi de canto
  float k = 0.185 + 0.012 * sin(uClock * 0.07);
  vec2 d = vec2(p.x, p.y / k);
  float rd = length(d);
  vec3 disk = vec3(0.0);
  // la parte trasera queda oculta tras la sombra: ahí ni se calcula
  if (uDisk > 0.0 && !(r < 1.0 && p.y > 0.0)) disk = diskEmit(d, rd) * uDisk;
  float dalpha = clamp(dot(disk, vec3(0.33)) * 1.2, 0.0, 1.0);

  // ── Resplandor y destello anamórfico sobre el plano del disco
  float haze = exp(-abs(p.y) * 5.0) * exp(-max(abs(p.x) - 1.0, 0.0) * 0.6) * 0.07;
  float flare = exp(-abs(p.y) * 60.0) * exp(-abs(p.x) * 0.2) * 0.13;

  vec3 col = bg;
  col += halo * uDisk;
  col += vec3(1.0, 0.86, 0.66) * (ring * 1.4 + ringGlow) * max(uDisk, uFlash);
  col += (vec3(1.0, 0.6, 0.28) * haze + vec3(1.0, 0.8, 0.58) * flare) * uDisk;
  col = col * (1.0 - dalpha * 0.9) + disk * 1.7;
  // destello de encendido (intro)
  col += vec3(1.0, 0.9, 0.76) * uFlash * (exp(-max(r - 1.0, 0.0) * 1.4) * 1.6 + exp(-abs(p.y) * 18.0) * 0.6);
  col *= 1.0 + uPulse * 0.4;

  // Tonemapping cinematográfico (ACES) + grano de película
  col *= 1.05;
  col = clamp((col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14), 0.0, 1.0);
  col += (hash(fc + fract(uClock * 7.13) * vec2(311.0, 173.0)) - 0.5) * 0.026;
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

// Encuadre final: centrado y dominando la pantalla, con espacio abajo para el título gigante.
export function holeGeometry(w, h) {
  if (w >= 1024) return { x: w * 0.5, y: h * 0.4, s: Math.min(w * 0.075, h * 0.12) }
  return { x: w * 0.5, y: h * 0.35, s: Math.min(w * 0.15, h * 0.075, 64) }
}

// Encuadre de la intro: un poco más cerca y más abajo; la cámara retrocede al terminar.
function introGeometry(w, h) {
  const g = holeGeometry(w, h)
  return { x: g.x, y: h * 0.43, s: g.s * 1.25 }
}

// Caída al agujero: 0 arriba de la página → 1 cuando la sombra ya llenó la pantalla.
export function fallProgress() {
  return Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 1.2)))
}

// Intervalo entre frames (ms) → el de la frecuencia estándar más cercana. Meta: hasta 120 fps.
const RATES = [60, 75, 90, 100, 120, 144, 165, 240]
function snapRefresh(ms) {
  let best = 60
  for (const hz of RATES) if (Math.abs(1000 / hz - ms) < Math.abs(1000 / best - ms)) best = hz
  return 1000 / Math.min(best, 120)
}

const clamp01 = (x) => Math.min(1, Math.max(0, x))
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const easeOut = (t) => 1 - Math.pow(1 - t, 3)
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const lerp = (a, b, t) => a + (b - a) * t

// Estado de la secuencia de encendido a los `e` ms de la intro.
function introState(e) {
  if (!Number.isFinite(e)) return { stars: 1, lens: 1, grow: 1, flash: 0, disk: 1, speed: 1, zoom: 1, cam: 1 }
  return {
    stars: smooth(0, 800, e),
    lens: smooth(300, 1900, e),
    grow: 0.06 + 0.94 * easeOut(smooth(250, 1900, e)),
    flash: Math.exp(-Math.pow((e - 1850) / 230, 2)),
    disk: smooth(1650, 2700, e),
    speed: 1 + 9 * (1 - smooth(1700, 3700, e)),
    zoom: 1 + 1.3 * (1 - easeOut(smooth(0, 3200, e))),
    cam: easeInOut(smooth(INTRO.camera, INTRO.total - 300, e)),
  }
}

export default function BlackHole({ pulseRef, className = '' }) {
  const canvasRef = useRef(null)
  const [fallback, setFallback] = useState(false)

  useEffect(() => {
    if (fallback) introFinish()
  }, [fallback])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' })
    if (!gl) {
      setFallback(true)
      return
    }
    gl.getExtension('OES_standard_derivatives')
    const vs = compile(gl, gl.VERTEX_SHADER, VERT)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
    if (!vs || !fs) {
      setFallback(true)
      return
    }
    const prog = gl.createProgram()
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
      ['uPx', 'uTime', 'uClock', 'uC', 'uS', 'uM', 'uMm', 'uPulse', 'uLens', 'uDisk', 'uFlash', 'uStars', 'uZoom'].map((n) => [
        n,
        gl.getUniformLocation(prog, n),
      ]),
    )

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(pointer: coarse)').matches
    // Resolución de render (px por px CSS). Empieza en la máxima y se ajusta sola.
    const maxQuality = Math.min(window.devicePixelRatio || 1, coarse ? 1 : 1.25)
    // nunca baja tanto como para que se note pixelado: como mucho un 20% menos
    const minQuality = maxQuality * 0.8
    let quality = maxQuality
    let cssW = 0
    let cssH = 0
    const mouse = { x: -9999, y: -9999, mass: 0, target: 0 }

    const applySize = () => {
      canvas.width = Math.max(1, Math.round(cssW * quality))
      canvas.height = Math.max(1, Math.round(cssH * quality))
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    const resize = () => {
      const r = canvas.getBoundingClientRect()
      cssW = r.width
      cssH = r.height
      applySize()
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
    const onLeave = () => {
      mouse.target = 0
    }
    if (!coarse) {
      window.addEventListener('pointermove', onMove, { passive: true })
      document.addEventListener('pointerleave', onLeave)
    }

    let raf = 0
    let visible = true
    let last = performance.now()
    let t = 14 // el disco arranca ya "girando"
    let clock = 0

    // ── Resolución dinámica para ir a la frecuencia de la pantalla (hasta 120 fps)
    // Se mide el intervalo más corto entre frames (= refresco de la pantalla).
    // Si los frames llegan tarde de forma sostenida, se baja un poco la resolución
    // del render; si sobra tiempo, se vuelve a subir (sin pasar de un techo que
    // ya demostró ir lento, para no oscilar).
    let refresh = 1000 / 60
    let calib = 20 // primeros frames: solo se mide el refresco de la pantalla
    const calibMs = []
    let lowN = 0
    let lowSum = 0
    const recent = []
    let slowMs = 0
    let fastMs = 0
    let ceiling = maxQuality
    let lastUp = -1e9
    let qBeforeUp = maxQuality
    const setQuality = (q) => {
      q = Math.round(q * 100) / 100
      if (q === quality) return
      quality = q
      applySize()
      recent.length = 0
      slowMs = fastMs = 0
    }
    const pace = (now, ms) => {
      if (calib > 0) {
        if (ms > 3) calibMs.push(ms)
        if (--calib === 0 && calibMs.length >= 5) {
          // la mediana (no el mínimo: al cargar a veces llegan dos frames casi juntos)
          // ajustada a la frecuencia estándar más cercana: 60, 75, 90, 120, 144 Hz…
          calibMs.sort((a, b) => a - b)
          refresh = snapRefresh(calibMs[calibMs.length >> 1])
        }
        return
      }
      // si de forma sostenida llegan frames claramente más rápidos, la pantalla refresca más rápido
      if (ms > 3 && ms < refresh * 0.8) {
        lowN++
        lowSum += ms
        if (lowN >= 30) {
          refresh = snapRefresh(lowSum / lowN)
          lowN = lowSum = 0
        }
      } else if (lowN > 0) {
        lowN = Math.max(0, lowN - 1)
      }
      recent.push(ms)
      if (recent.length > 20) recent.shift()
      if (recent.length < 20) return
      const avg = recent.reduce((a, b) => a + b, 0) / recent.length
      if (avg > refresh * 1.3) {
        slowMs += ms
        fastMs = 0
      } else {
        slowMs = 0
        fastMs = avg < refresh * 1.08 ? fastMs + ms : 0
      }
      if (slowMs > 1000 && quality > minQuality) {
        // si acabamos de subir y volvió a ir lento, ese nivel queda como techo
        if (now - lastUp < 3000) ceiling = qBeforeUp
        setQuality(Math.max(minQuality, quality * 0.9))
      } else if (fastMs > 2500 && quality < ceiling) {
        qBeforeUp = quality
        lastUp = now
        setQuality(Math.min(ceiling, quality / 0.9))
      }
    }

    const draw = (now) => {
      // calibración (≈0.1 s, tapada por la cortina de la intro): se mide sin dibujar
      if (calib > 0 && !reduced) {
        pace(now, now - last)
        last = now
        raf = requestAnimationFrame(draw)
        return
      }
      // (antes de dibujar: cambiar el tamaño del canvas lo borra)
      if (!reduced) pace(now, now - last)
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      raf = 0
      const s = introState(introElapsed(now))
      const fall = fallProgress()
      t += dt * s.speed * (1 + fall * 2.5)
      clock += dt
      const inIntro = !introDone()
      mouse.mass += ((inIntro ? 0 : mouse.target) - mouse.mass) * Math.min(dt * 4, 1)
      if (pulseRef) pulseRef.current = Math.max(0, (pulseRef.current || 0) - dt * 1.6)

      // Cámara: del encuadre de la intro a la posición final, con una deriva muy lenta.
      const fin = holeGeometry(cssW, cssH)
      const ini = introGeometry(cssW, cssH)
      const drift = reduced ? 0 : 1
      // y al hacer scroll, la cámara cae hacia la sombra hasta que llena la pantalla.
      const gx = lerp(ini.x, fin.x, s.cam) + Math.sin(clock * 0.11) * 4 * drift
      const gy = lerp(lerp(ini.y, fin.y, s.cam) + Math.cos(clock * 0.09) * 3 * drift, cssH * 0.5, smooth(0, 0.7, fall))
      const gs = lerp(ini.s, fin.s, s.cam) * s.grow * (1 + 22 * Math.pow(fall, 2.4))

      gl.uniform1f(u.uPx, quality)
      gl.uniform1f(u.uTime, t)
      gl.uniform1f(u.uClock, clock)
      gl.uniform2f(u.uC, gx, cssH - gy)
      gl.uniform1f(u.uS, gs)
      gl.uniform2f(u.uM, mouse.x, mouse.y)
      gl.uniform1f(u.uMm, mouse.mass)
      gl.uniform1f(u.uPulse, pulseRef?.current || 0)
      gl.uniform1f(u.uLens, s.lens)
      gl.uniform1f(u.uDisk, s.disk)
      gl.uniform1f(u.uFlash, s.flash)
      gl.uniform1f(u.uStars, s.stars)
      gl.uniform1f(u.uZoom, s.zoom)
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      if (visible && !document.hidden) raf = requestAnimationFrame(draw)
    }

    const start = () => {
      cancelAnimationFrame(raf)
      last = performance.now()
      recent.length = 0 // la pausa no cuenta como frame lento
      raf = requestAnimationFrame(draw)
    }

    let io
    const onScrollStill = () => requestAnimationFrame(draw)
    if (reduced) {
      requestAnimationFrame(draw) // imagen fija; solo se redibuja al hacer scroll
      visible = false
      window.addEventListener('scroll', onScrollStill, { passive: true })
    } else {
      io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting
        if (visible) start()
      })
      io.observe(canvas)
    }
    const onVis = () => {
      if (!document.hidden && visible) start()
    }
    document.addEventListener('visibilitychange', onVis)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io?.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('scroll', onScrollStill)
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
