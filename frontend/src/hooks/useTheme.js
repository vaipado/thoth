import { useCallback, useState } from 'react'
import { flushSync } from 'react-dom'

const STORAGE_KEY = 'thoth:theme'

export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'dark')

  const toggle = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark'
    const root = document.documentElement

    const apply = () => {
      root.dataset.theme = next
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'dark' ? '#0a0a0a' : '#f4f2ec')
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        // sem armazenamento: o tema vale só para esta sessão
      }
      // garante que o ícone já esteja atualizado na "foto" do novo tema
      flushSync(() => setTheme(next))
    }

    // navegador sem View Transitions: troca direta
    if (!document.startViewTransition) {
      apply()
      return
    }

    // desliga as transitions individuais para tudo mudar junto
    root.classList.add('theme-switching')
    const transition = document.startViewTransition(apply)
    transition.finished.finally(() => root.classList.remove('theme-switching'))
  }, [theme])

  return { theme, toggle }
}