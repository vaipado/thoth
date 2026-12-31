import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque/wdth.css'
import '@fontsource-variable/instrument-sans/index.css'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import './index.css'
import App from './App.jsx'

// Rolagem suave em toda a página
new Lenis({
  autoRaf: true,
  lerp: 0.08, // menor = mais suave
  anchors: true,
  allowNestedScroll: true, // listas e popovers continuam rolando
  respectReducedMotion: false, // roda mesmo com as animações do Windows desligadas
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
