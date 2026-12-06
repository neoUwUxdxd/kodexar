import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BRAND } from './config.js'

// Mensaje para quien abra la consola del navegador.
const HOLE = String.raw`
                 .  ·   ✦        ·
          ·   . ─────────────── .     ·
        .  ─── ░░▒▒▓▓█████▓▓▒▒░░ ───  .
   ═══════════ ▒▓███████████████▓▒ ═══════════
        '  ─── ░░▒▒▓▓█████▓▓▒▒░░ ───  '
          ·   ' ─────────────── '     ·
                 ·   ✦      .   ·`
console.log(
  `%c${HOLE}\n\n%c${BRAND.name}%c  ¿Eres dev? Hablemos: ${BRAND.email}\n%cSi se puede imaginar, Kodexar lo programa.`,
  'color:#FFB454;font-family:monospace;line-height:1.1',
  'color:#030304;background:#FFE8C2;font-weight:800;padding:2px 8px;border-radius:4px;font-family:monospace',
  'color:#FFE8C2;font-family:monospace',
  'color:#948B85;font-family:monospace;font-style:italic',
)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
