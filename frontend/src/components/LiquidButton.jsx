import { useCallback, useEffect, useRef } from 'react'

const WAVE_STEPS = 20

// Canvas global compartilhado para o splash de gotas (evita criar 1 canvas por botão).
let fxCanvas = null
let fxCtx = null
let fxRafId = null
let lastFxTime = 0
let particles = []

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  )
}

function ensureFxCanvas() {
  if (fxCanvas && fxCanvas.isConnected) return fxCanvas
  const canvas = document.createElement('canvas')
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100vw',
    height: '100vh',
    pointerEvents: 'none',
    zIndex: '99999',
  })
  document.body.appendChild(canvas)
  fxCanvas = canvas
  fxCtx = canvas.getContext('2d')
  return canvas
}

function resizeFxCanvas() {
  const canvas = ensureFxCanvas()
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const vw = window.innerWidth
  const vh = window.innerHeight
  const physW = Math.round(vw * dpr)
  const physH = Math.round(vh * dpr)

  if (canvas.width !== physW || canvas.height !== physH) {
    canvas.width = physW
    canvas.height = physH
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
}

function animateParticles(now) {
  if (!fxCtx) {
    fxRafId = null
    return
  }

  const dt = lastFxTime ? Math.min(3, (now - lastFxTime) / 16.667) : 1
  lastFxTime = now

  const vw = window.innerWidth
  const vh = window.innerHeight
  fxCtx.clearRect(0, 0, vw, vh)

  particles = particles.filter((p) => p.alpha > 0.02)

  for (const p of particles) {
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.vy += 0.14 * dt
    p.vx *= Math.pow(0.97, dt)
    p.alpha -= p.decay * dt

    fxCtx.save()
    fxCtx.globalAlpha = Math.max(0, p.alpha)
    fxCtx.fillStyle = p.color
    fxCtx.beginPath()
    fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
    fxCtx.fill()
    fxCtx.restore()
  }

  if (particles.length > 0) {
    fxRafId = requestAnimationFrame(animateParticles)
  } else {
    fxCtx.clearRect(0, 0, vw, vh)
    fxRafId = null
    lastFxTime = 0
  }
}

function spawnParticles(event, element, customCount, respectReducedMotion) {
  if (!element || (respectReducedMotion && prefersReducedMotion())) return

  resizeFxCanvas()
  const rect = element.getBoundingClientRect()
  const isCompact = Math.max(rect.width, rect.height) <= 44
  const count = customCount ?? (isCompact ? 12 : 22)

  // Se o clique veio do teclado (Enter/Espaço), solta as gotas do centro do botão.
  const originX = event.clientX || rect.left + rect.width / 2
  const originY = event.clientY || rect.top + rect.height / 2

  const computed = getComputedStyle(element)
  const color = computed.getPropertyValue('--liquid-particle').trim() || '#fdd738'

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4
    const speed = isCompact ? 1.5 + Math.random() * 2.7 : 2.2 + Math.random() * 4.2
    const size = isCompact ? 1.6 + Math.random() * 2.1 : 2.2 + Math.random() * 3.5

    particles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (isCompact ? 1.0 : 1.5),
      size,
      alpha: 1,
      decay: 0.02 + Math.random() * 0.025,
      color,
    })
  }

  if (!fxRafId) {
    lastFxTime = 0
    fxRafId = requestAnimationFrame(animateParticles)
  }
}

function buildWaveClip(level, amplitude, phase) {
  if (level <= 0.002) return 'inset(100% 0 0 0)'
  if (level >= 1.18) return 'inset(0 0 0 0)'

  const baseY = (1 - level) * 100
  const activeAmp = level > 0.01 && level < 1.15 ? amplitude * 100 : 0
  const points = []

  for (let i = 0; i <= WAVE_STEPS; i++) {
    const t = i / WAVE_STEPS
    const x = (t * 100).toFixed(2)
    const y = (baseY + Math.sin(t * Math.PI * 2 * 1.5 + phase) * activeAmp).toFixed(2)
    points.push(`${x}% ${y}%`)
  }

  points.push('100% 120%', '0% 120%')
  return `polygon(${points.join(', ')})`
}

/**
 * Wrapper de botão/link com preenchimento líquido animado por onda senoidal,
 * troca de cor precisa na linha d'água (texto + SVG) e gotas no clique.
 */
export function LiquidButton({
  as = 'button',
  type = 'button',
  disabled = false,
  className = '',
  children,
  badge = null,
  amplitude = 0.14,
  speed = 0.1,
  fillSpeed = 0.06,
  respectReducedMotion = false,
  particleCount,
  ref,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  onClick,
  ...rest
}) {
  const elRef = useRef(null)
  const fillRef = useRef(null)
  const rafRef = useRef(null)
  const stateRef = useRef({
    progress: 0,
    target: 0,
    phase: 0,
    hovered: false,
    focused: false,
    lastTime: 0,
  })

  const setRefs = useCallback(
    (node) => {
      elRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [ref]
  )

  const applyClip = useCallback((progress, phase) => {
    const fill = fillRef.current
    if (!fill) return

    if (progress <= 0.002) {
      fill.style.clipPath = 'inset(100% 0 0 0)'
      fill.style.visibility = 'hidden'
      return
    }

    fill.style.visibility = 'visible'
    if (progress >= 0.997) {
      fill.style.clipPath = 'inset(0 0 0 0)'
      return
    }

    const level = Math.min(1.25, Math.max(0, progress * 1.25))
    fill.style.clipPath = buildWaveClip(level, amplitude, phase)
  }, [amplitude])

  const startLoop = useCallback(() => {
    if (rafRef.current != null) return

    const tick = (now) => {
      const s = stateRef.current
      const dt = s.lastTime ? Math.min(3, (now - s.lastTime) / 16.667) : 1
      s.lastTime = now

      if (respectReducedMotion && prefersReducedMotion()) {
        s.progress = s.target
        applyClip(s.progress, s.phase)
        rafRef.current = null
        s.lastTime = 0
        return
      }

      const ease = 1 - Math.pow(1 - fillSpeed, dt)
      s.progress += (s.target - s.progress) * ease
      s.phase += speed * dt

      const doneRising = s.target === 1 && 1 - s.progress < 0.003
      const doneFalling = s.target === 0 && s.progress < 0.003

      if (doneRising || doneFalling) {
        s.progress = s.target
        applyClip(s.progress, s.phase)
        rafRef.current = null
        s.lastTime = 0
        return
      }

      applyClip(s.progress, s.phase)
      rafRef.current = requestAnimationFrame(tick)
    }

    stateRef.current.lastTime = 0
    rafRef.current = requestAnimationFrame(tick)
  }, [applyClip, speed, fillSpeed, respectReducedMotion])

  const syncTarget = useCallback(() => {
    const s = stateRef.current
    const next = !disabled && (s.hovered || s.focused) ? 1 : 0
    if (next === s.target) return
    s.target = next
    startLoop()
  }, [disabled, startLoop])

  useEffect(() => {
    if (!disabled) return
    const s = stateRef.current
    s.hovered = false
    s.focused = false
    s.target = 0
    s.progress = 0
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    applyClip(0, s.phase)
  }, [disabled, applyClip])

  useEffect(() => {
    return () => {
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [])

  const handlePointerEnter = (e) => {
    if (e.pointerType !== 'touch') {
      stateRef.current.hovered = true
      syncTarget()
    }
    onPointerEnter?.(e)
  }

  const handlePointerLeave = (e) => {
    if (e.pointerType !== 'touch') {
      stateRef.current.hovered = false
      syncTarget()
    }
    onPointerLeave?.(e)
  }

  const handleFocus = (e) => {
    if (e.currentTarget.matches(':focus-visible')) {
      stateRef.current.focused = true
      syncTarget()
    }
    onFocus?.(e)
  }

  const handleBlur = (e) => {
    stateRef.current.focused = false
    syncTarget()
    onBlur?.(e)
  }

  const handleClick = (e) => {
    if (!disabled) {
      spawnParticles(e, elRef.current, particleCount, respectReducedMotion)
    }
    onClick?.(e)
  }

  const Component = as
  const tagProps = Component === 'button' ? { type, disabled } : {}

  return (
    <Component
      ref={setRefs}
      className={`liquid-btn${className ? ` ${className}` : ''}`}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onClick={handleClick}
      {...tagProps}
      {...rest}
    >
      <span className="liquid-btn__base">{children}</span>
      <span className="liquid-btn__clip" aria-hidden="true">
        <span ref={fillRef} className="liquid-btn__fill">
          {children}
        </span>
      </span>
      {badge}
    </Component>
  )
}