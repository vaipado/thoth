import { useEffect, useRef, useState } from 'react'

const SYMBOLS = [
  // Ankh
  <g key="ankh" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="0" cy="-6" rx="4" ry="5" />
    <line x1="0" y1="-1" x2="0" y2="9" />
    <line x1="-5" y1="2" x2="5" y2="2" />
  </g>,
  // Olho de Hórus (estilizado)
  <g key="eye" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M -8 0 Q 0 -6.5 8 0 Q 0 6.5 -8 0 Z" />
    <circle cx="0" cy="0" r="2.2" fill="currentColor" stroke="none" />
    <path d="M -6 -5 Q 0 -9.5 7 -4.5" />
    <path d="M -2 4.5 L -4 9" />
  </g>,
  // Disco Solar de Rá
  <g key="sun" fill="none" stroke="currentColor" strokeWidth="1.6">
    <circle cx="0" cy="0" r="4.5" fill="currentColor" />
    <circle cx="0" cy="0" r="7.8" strokeDasharray="2.5 2.5" />
  </g>,
  // Pilar Djed
  <g key="djed" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
    <path d="M -4 9 L 4 9 M -3 9 L -2 -2 M 3 9 L 2 -2" />
    <line x1="-6" y1="-2" x2="6" y2="-2" />
    <line x1="-6" y1="-5" x2="6" y2="-5" />
    <line x1="-5" y1="-8" x2="5" y2="-8" />
  </g>,
  // Pirâmide Benben
  <g key="pyramid" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
    <polygon points="0,-8 8,7 -8,7" />
    <line x1="0" y1="-8" x2="0" y2="7" opacity="0.6" />
    <line x1="-4.5" y1="0" x2="4.5" y2="0" opacity="0.6" />
  </g>,
  // Lua Crescente de Thoth
  <g key="moon" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M -6 0 A 7 7 0 0 0 6 0 A 5.2 5.2 0 0 1 -6 0 Z" fill="currentColor" />
    <circle cx="0" cy="-3.5" r="3.2" />
  </g>,
  // Ondas do Nilo
  <g key="nile" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="-8,-4 -5,-7 -2,-4 1,-7 4,-4 7,-7" />
    <polyline points="-8,0 -5,-3 -2,0 1,-3 4,0 7,-3" />
    <polyline points="-8,4 -5,1 -2,4 1,1 4,4 7,1" />
  </g>,
  // Estrela Sba
  <g key="star" fill="currentColor">
    <polygon points="0,-8 1.9,-2.2 8,-2.2 3,1.4 4.8,7.2 0,3.6 -4.8,7.2 -3,1.4 -8,-2.2 -1.9,-2.2" />
  </g>,
  // Lótus
  <g key="lotus" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
    <path d="M 0 -8 Q 4 -1 0 7 Q -4 -1 0 -8 Z" />
    <path d="M -1 6 Q -7 3 -8 -4 Q -3 -2 0 4" />
    <path d="M 1 6 Q 7 3 8 -4 Q 3 -2 0 4" />
  </g>,
  // Pena de Ma'at
  <g key="feather" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M 0 9 L 0 -5 C 0 -9 6 -9 6 -4 C 6 1 2 4 0 5" />
    <line x1="0" y1="-2" x2="4.5" y2="-4.5" />
    <line x1="0" y1="1.5" x2="4" y2="-1" />
  </g>,
]

// 20 símbolos = 2 ciclos completos de 10 símbolos
const RING_ITEMS = [...SYMBOLS, ...SYMBOLS]

export function ThothRing({
  imageSrc,
  alt = 'Emblema central',
  baseSpeed = 10,
  maxSpeed = 280,
  accelRate = 0.45,
  decelRate = 0.35,
  goldColor = 'var(--gold-text)',
  className = '',
}) {
  const ringRef = useRef(null)
  const isHoveredRef = useRef(false)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    isHoveredRef.current = hovered
  }, [hovered])

  useEffect(() => {
    let rafId = 0
    let lastTime = performance.now()
    let angle = 0
    let currentSpeed = baseSpeed

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now

      const targetSpeed = isHoveredRef.current ? maxSpeed : baseSpeed
      const rate = isHoveredRef.current ? accelRate : decelRate

      currentSpeed += (targetSpeed - currentSpeed) * (1 - Math.exp(-rate * dt))
      angle = (angle + currentSpeed * dt) % 360

      if (ringRef.current) {
        ringRef.current.setAttribute('transform', `rotate(${angle.toFixed(3)} 210 210)`)
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [baseSpeed, maxSpeed, accelRate, decelRate])

  return (
    <div
      className={`thoth-ring${className ? ` ${className}` : ''}`}
      style={{ color: goldColor }}
    >
      <svg
        viewBox="0 0 420 420"
        aria-hidden="true"
        className="thoth-ring__svg"
      >
        <g ref={ringRef}>
          <circle
            cx="210"
            cy="210"
            r="196"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            opacity="0.7"
          />
          <circle
            cx="210"
            cy="210"
            r="152"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            opacity="0.7"
          />

          {RING_ITEMS.map((symbol, index) => {
            const deg = (360 / RING_ITEMS.length) * index
            return (
              <g
                key={index}
                transform={`rotate(${deg} 210 210) translate(210 36)`}
              >
                {symbol}
              </g>
            )
          })}
        </g>
      </svg>

      <div
        className="thoth-ring__center"
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <img
          src={imageSrc}
          alt={alt}
          draggable={false}
          className="thoth-ring__img"
        />
      </div>
    </div>
  )
}