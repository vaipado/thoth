import { useRef } from 'react'
import GameCard from './GameCard'

const prefersReducedMotion = () =>
  typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function FeaturedDeal({ deal, store }) {
  const ref = useRef(null)

  const handleMove = (e) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return
    const el = ref.current
    const rect = el.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width
    const y = (e.clientY - rect.top) / rect.height
    el.classList.add('is-active')
    el.style.transform = `rotateY(${(x - 0.5) * 14}deg) rotateX(${(0.5 - y) * 12}deg)`
    el.style.setProperty('--gx', `${x * 100}%`)
    el.style.setProperty('--gy', `${y * 100}%`)
  }

  const handleLeave = () => {
    ref.current.classList.remove('is-active')
    ref.current.style.transform = ''
  }

  return (
    <div className="hero__ticket">
      <div ref={ref} className="tilt" onPointerMove={handleMove} onPointerLeave={handleLeave}>
        <span className="hero__badge">Oferta do momento</span>
        <GameCard deal={deal} store={store} featured />
        <span className="tilt__glare" aria-hidden="true" />
      </div>
    </div>
  )
}
