import { useEffect, useState } from 'react'

export function useHideOnScroll(offset = 64) {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let lastY = window.scrollY

    const handleScroll = () => {
      const y = window.scrollY
      // ignora movimentos mínimos para a barra não ficar piscando
      if (Math.abs(y - lastY) < 6 && y > offset) return
      setHidden(y > lastY && y > offset)
      lastY = y
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [offset])

  return hidden
}
