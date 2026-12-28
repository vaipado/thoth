import { useCallback, useState } from 'react'

const STORAGE_KEY = 'gdt:theme'

// O tema inicial é aplicado por um script no index.html (antes da pintura, sem "flash").
export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'dark')

  const toggle = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'dark' ? '#0b0e22' : '#eef0fb')
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // sem armazenamento: o tema vale só para esta sessão
    }
    setTheme(next)
  }, [theme])

  return { theme, toggle }
}
