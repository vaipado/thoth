import { useEffect, useRef, useState } from 'react'

function readThemeTextColor() {
  if (typeof document === 'undefined') return '#f3f2ed'
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--text').trim()
  return /^#[0-9a-fA-F]{6}$/.test(raw) ? raw : '#f3f2ed'
}

/**
 * Renderiza uma palavra em <canvas> transparente com simulação de onda 2D,
 * refração apenas nos glifos e hit-testing em nível de pixel.
 */
export function LiquidWord({
  text = 'THOTH',
  fontSize,
  fontFamily = "'Bricolage Grotesque Variable', 'Bricolage Grotesque', system-ui, sans-serif",
  fontWeight = 800,
  baseColor,
  padding = 24,
  damping = 0.962,
  distortStrength = 10.5,
  className = '',
  style = {},
}) {
  const canvasRef = useRef(null)
  const [resolvedColor, setResolvedColor] = useState(() => baseColor || readThemeTextColor())

  useEffect(() => {
    if (baseColor) {
      setResolvedColor(baseColor)
      return
    }

    const syncColor = () => setResolvedColor(readThemeTextColor())
    syncColor()

    const observer = new MutationObserver(syncColor)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })

    return () => observer.disconnect()
  }, [baseColor])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const HIT_ALPHA_THRESHOLD = 40

    const maskCanvas = document.createElement('canvas')
    const maskCtx = maskCanvas.getContext('2d')

    const hitCanvas = document.createElement('canvas')
    const hitCtx = hitCanvas.getContext('2d', { willReadFrequently: true })

    const outCanvas = document.createElement('canvas')
    const outCtx = outCanvas.getContext('2d')

    let cssWidth = 300
    let cssHeight = 120
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let physWidth = 300
    let physHeight = 120

    let hitAlphaData = null
    let maskPixels = null
    let outImg = null
    let outData = null

    let gridScale = 2
    let gridW = 150
    let gridH = 60
    let waveCurr = null
    let wavePrev = null

    let lastMoveX = -999
    let lastMoveY = -999
    let rafId = null
    let isLoopRunning = false
    let maxEnergy = 0
    let isDestroyed = false

    function parseHexColor(hex) {
      const clean = (hex || '').replace('#', '')
      if (clean.length === 6) {
        return {
          r: parseInt(clean.slice(0, 2), 16),
          g: parseInt(clean.slice(2, 4), 16),
          b: parseInt(clean.slice(4, 6), 16),
        }
      }
      return { r: 243, g: 242, b: 237 }
    }

    const baseRgb = parseHexColor(resolvedColor)

    function rebuildLayoutAndMasks() {
      if (isDestroyed) return
      dpr = Math.min(window.devicePixelRatio || 1, 2)

      const parentWidth = canvas.parentElement?.clientWidth || window.innerWidth
      const resolvedFontSize =
        typeof fontSize === 'number'
          ? fontSize
          : Math.max(54, Math.min(188, parentWidth * 0.24))

      const fontString = `${fontWeight} ${resolvedFontSize}px ${fontFamily}`

      maskCtx.font = fontString
      maskCtx.textBaseline = 'alphabetic'
      maskCtx.textAlign = 'left'

      const mWord = maskCtx.measureText(text)
      const mCap = maskCtx.measureText('H')

      const left =
        typeof mWord.actualBoundingBoxLeft === 'number' ? mWord.actualBoundingBoxLeft : 0
      const right =
        typeof mWord.actualBoundingBoxRight === 'number'
          ? mWord.actualBoundingBoxRight
          : mWord.width
      const glyphWidth = Math.max(1, left + right)

      const capAscent =
        typeof mCap.actualBoundingBoxAscent === 'number' && mCap.actualBoundingBoxAscent > 0
          ? mCap.actualBoundingBoxAscent
          : resolvedFontSize * 0.73

      cssWidth = Math.ceil(glyphWidth + padding * 2)
      cssHeight = Math.ceil(capAscent + padding * 2)

      physWidth = Math.max(1, Math.round(cssWidth * dpr))
      physHeight = Math.max(1, Math.round(cssHeight * dpr))

      canvas.style.width = `${cssWidth}px`
      canvas.style.height = `${cssHeight}px`
      canvas.style.maxWidth = '100%'
      canvas.width = physWidth
      canvas.height = physHeight

      const drawX = padding + left
      const baselineY = cssHeight * 0.5 + capAscent * 0.5

      maskCanvas.width = physWidth
      maskCanvas.height = physHeight
      maskCtx.setTransform(1, 0, 0, 1, 0, 0)
      maskCtx.clearRect(0, 0, physWidth, physHeight)
      maskCtx.scale(dpr, dpr)
      maskCtx.font = fontString
      maskCtx.fillStyle = resolvedColor
      maskCtx.textBaseline = 'alphabetic'
      maskCtx.textAlign = 'left'
      maskCtx.fillText(text, drawX, baselineY)
      maskPixels = maskCtx.getImageData(0, 0, physWidth, physHeight).data

      outCanvas.width = physWidth
      outCanvas.height = physHeight
      outImg = outCtx.createImageData(physWidth, physHeight)
      outData = outImg.data

      hitCanvas.width = cssWidth
      hitCanvas.height = cssHeight
      hitCtx.setTransform(1, 0, 0, 1, 0, 0)
      hitCtx.clearRect(0, 0, cssWidth, cssHeight)
      hitCtx.font = fontString
      hitCtx.fillStyle = '#ffffff'
      hitCtx.textBaseline = 'alphabetic'
      hitCtx.textAlign = 'left'
      hitCtx.fillText(text, drawX, baselineY)
      hitAlphaData = hitCtx.getImageData(0, 0, cssWidth, cssHeight).data

      gridScale = cssWidth > 600 ? 3 : 2
      gridW = Math.max(16, Math.ceil(cssWidth / gridScale))
      gridH = Math.max(12, Math.ceil(cssHeight / gridScale))

      waveCurr = new Float32Array(gridW * gridH)
      wavePrev = new Float32Array(gridW * gridH)
      maxEnergy = 0

      renderFrame()
    }

    function disturbPoint(x, y, radiusPx, strength) {
      if (!wavePrev) return
      const cx = x / gridScale
      const cy = y / gridScale
      const r = Math.max(2, radiusPx / gridScale)
      const r2 = r * r

      const minX = Math.max(1, Math.floor(cx - r))
      const maxX = Math.min(gridW - 2, Math.ceil(cx + r))
      const minY = Math.max(1, Math.floor(cy - r))
      const maxY = Math.min(gridH - 2, Math.ceil(cy + r))

      for (let gy = minY; gy <= maxY; gy++) {
        const dy = gy - cy
        const row = gy * gridW
        for (let gx = minX; gx <= maxX; gx++) {
          const dx = gx - cx
          const d2 = dx * dx + dy * dy
          if (d2 < r2) {
            const falloff = 1 - d2 / r2
            wavePrev[row + gx] += strength * falloff * falloff
          }
        }
      }
      ensureLoopRunning()
    }

    function disturbLine(x0, y0, x1, y1, radiusPx, strength) {
      const dx = x1 - x0
      const dy = y1 - y0
      const dist = Math.hypot(dx, dy)
      const step = Math.max(2, radiusPx * 0.35)
      const steps = Math.max(1, Math.ceil(dist / step))

      for (let i = 0; i <= steps; i++) {
        const t = i / steps
        disturbPoint(x0 + dx * t, y0 + dy * t, radiusPx, strength)
      }
    }

    function stepWaveSimulation() {
      let peak = 0

      for (let y = 1; y < gridH - 1; y++) {
        const row = y * gridW
        for (let x = 1; x < gridW - 1; x++) {
          const i = row + x
          const neighbors =
            (wavePrev[i - 1] +
              wavePrev[i + 1] +
              wavePrev[i - gridW] +
              wavePrev[i + gridW]) *
            0.5
          const val = (neighbors - waveCurr[i]) * damping
          waveCurr[i] = val

          const absVal = val < 0 ? -val : val
          if (absVal > peak) peak = absVal
        }
      }

      const tmp = wavePrev
      wavePrev = waveCurr
      waveCurr = tmp
      maxEnergy = peak
    }

    function renderFrame() {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, physWidth, physHeight)

      if (!wavePrev || maxEnergy < 0.002 || !maskPixels || !outData) {
        ctx.globalCompositeOperation = 'source-over'
        ctx.globalAlpha = 1
        ctx.drawImage(maskCanvas, 0, 0)
        return
      }

      const w = gridW
      const h = gridH
      const src = wavePrev
      const dst = outData
      const mask = maskPixels
      const scaleX = w / physWidth
      const scaleY = h / physHeight
      const displace = distortStrength * dpr

      for (let py = 0; py < physHeight; py++) {
        const gy = Math.min(h - 1, Math.floor(py * scaleY))
        const gyUp = gy > 0 ? gy - 1 : 0
        const gyDn = gy < h - 1 ? gy + 1 : h - 1
        const gRow = gy * w
        const pRow = py * physWidth

        for (let px = 0; px < physWidth; px++) {
          const gx = Math.min(w - 1, Math.floor(px * scaleX))
          const gxL = gx > 0 ? gx - 1 : 0
          const gxR = gx < w - 1 ? gx + 1 : w - 1
          const gi = gRow + gx

          const slopeX = src[gRow + gxR] - src[gRow + gxL]
          const slopeY = src[gyDn * w + gx] - src[gyUp * w + gx]
          const height = src[gi]

          const srcX = Math.max(0, Math.min(physWidth - 1, Math.round(px - slopeX * displace)))
          const srcY = Math.max(0, Math.min(physHeight - 1, Math.round(py - slopeY * displace)))
          const mIdx = (srcY * physWidth + srcX) * 4
          const alpha = mask[mIdx + 3]

          const oIdx = (pRow + px) * 4

          if (alpha === 0) {
            dst[oIdx + 3] = 0
            continue
          }

          const intensity = Math.min(1, Math.abs(height) * 1.45 + Math.hypot(slopeX, slopeY) * 1.9)

          let r = baseRgb.r
          let g = baseRgb.g
          let b = baseRgb.b

          if (intensity > 0.015) {
            const light = Math.max(
              0,
              Math.min(1, (-slopeX * 0.65 - slopeY * 0.75) * 1.8 + height * 0.7 + 0.45)
            )
            let gr
            let gg
            let gb
            if (light < 0.55) {
              const t = light / 0.55
              gr = 150 + (253 - 150) * t
              gg = 109 + (215 - 109) * t
              gb = 8 + (56 - 8) * t
            } else {
              const t = (light - 0.55) / 0.45
              gr = 253 + (255 - 253) * t
              gg = 215 + (244 - 215) * t
              gb = 56 + (184 - 56) * t
            }

            r = r + (gr - r) * intensity
            g = g + (gg - g) * intensity
            b = b + (gb - b) * intensity
          }

          dst[oIdx] = r
          dst[oIdx + 1] = g
          dst[oIdx + 2] = b
          dst[oIdx + 3] = alpha
        }
      }

      outCtx.putImageData(outImg, 0, 0)
      ctx.drawImage(outCanvas, 0, 0)
    }

    function ensureLoopRunning() {
      if (isLoopRunning || isDestroyed) return
      isLoopRunning = true
      rafId = requestAnimationFrame(loop)
    }

    function loop() {
      if (isDestroyed) return
      stepWaveSimulation()
      renderFrame()

      if (maxEnergy > 0.002) {
        rafId = requestAnimationFrame(loop)
      } else {
        waveCurr.fill(0)
        wavePrev.fill(0)
        maxEnergy = 0
        renderFrame()
        isLoopRunning = false
        rafId = null
      }
    }

    function getLocalCoords(e) {
      const rect = canvas.getBoundingClientRect()
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      }
    }

    function isInsideGlyph(x, y) {
      if (!hitAlphaData) return false
      const px = Math.floor(x)
      const py = Math.floor(y)
      if (px < 0 || py < 0 || px >= cssWidth || py >= cssHeight) return false
      const alphaIdx = (py * cssWidth + px) * 4 + 3
      return hitAlphaData[alphaIdx] > HIT_ALPHA_THRESHOLD
    }

    const handlePointerMove = (e) => {
      const pt = getLocalCoords(e)
      const inside = isInsideGlyph(pt.x, pt.y)
      canvas.style.cursor = inside ? 'pointer' : 'default'

      if (!inside) {
        lastMoveX = -999
        lastMoveY = -999
        return
      }

      if (lastMoveX > -100) {
        disturbLine(lastMoveX, lastMoveY, pt.x, pt.y, 16, 0.36)
      } else {
        disturbPoint(pt.x, pt.y, 16, 0.42)
      }

      lastMoveX = pt.x
      lastMoveY = pt.y
    }

    const handlePointerDown = (e) => {
      const pt = getLocalCoords(e)
      if (isInsideGlyph(pt.x, pt.y)) {
        lastMoveX = pt.x
        lastMoveY = pt.y
        disturbPoint(pt.x, pt.y, 24, 1.35)
      }
    }

    const handlePointerLeave = () => {
      lastMoveX = -999
      lastMoveY = -999
      canvas.style.cursor = 'default'
    }

    canvas.addEventListener('pointermove', handlePointerMove, { passive: true })
    canvas.addEventListener('pointerdown', handlePointerDown, { passive: true })
    canvas.addEventListener('pointerleave', handlePointerLeave, { passive: true })

    let resizeTimer = null
    const handleResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer)
      resizeTimer = setTimeout(rebuildLayoutAndMasks, 100)
    }

    window.addEventListener('resize', handleResize)

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(rebuildLayoutAndMasks).catch(rebuildLayoutAndMasks)
    } else {
      rebuildLayoutAndMasks()
    }

    return () => {
      isDestroyed = true
      if (rafId) cancelAnimationFrame(rafId)
      if (resizeTimer) clearTimeout(resizeTimer)
      canvas.removeEventListener('pointermove', handlePointerMove)
      canvas.removeEventListener('pointerdown', handlePointerDown)
      canvas.removeEventListener('pointerleave', handlePointerLeave)
      window.removeEventListener('resize', handleResize)
    }
  }, [text, fontSize, fontFamily, fontWeight, resolvedColor, padding, damping, distortStrength])

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={text}
      className={className}
      style={{
        display: 'block',
        background: 'transparent',
        touchAction: 'none',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        cursor: 'default',
        ...style,
      }}
    />
  )
}