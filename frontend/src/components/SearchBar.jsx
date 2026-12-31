import { useEffect, useRef, useState } from 'react'
import { CloseIcon, SearchIcon } from './Icons'
import { LiquidButton } from './LiquidButton'

export default function SearchBar({
  initialValue = '',
  onSearch,
  onOpen,
  placeholder = 'Buscar jogos na Steam, GOG, Nuuvem...',
  disabled = false,
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState(initialValue)

  const containerRef = useRef(null)
  const inputRef = useRef(null)
  const toggleRef = useRef(null)

  useEffect(() => {
    setQuery(initialValue)
  }, [initialValue])

  useEffect(() => {
    if (!open) return

    const frame = requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true })
    })

    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false)
        setQuery(initialValue)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [open, initialValue])

  const openSearch = () => {
    if (disabled) return
    onOpen?.()
    setOpen(true)
  }

  const closeSearch = (restoreFocus = false) => {
    setOpen(false)
    setQuery(initialValue)
    if (restoreFocus) toggleRef.current?.focus()
  }

  const submitSearch = () => {
    const trimmed = query.trim()
    if (!trimmed) {
      inputRef.current?.focus({ preventScroll: true })
      return
    }
    onSearch?.(trimmed)
    setOpen(false)
  }

  const handleToggleClick = () => {
    if (!open) {
      openSearch()
      return
    }
    submitSearch()
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!open) {
      openSearch()
      return
    }
    submitSearch()
  }

  const handleClearOrClose = () => {
    if (query) {
      setQuery('')
      inputRef.current?.focus({ preventScroll: true })
      return
    }
    closeSearch(true)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Escape' && open) {
      event.stopPropagation()
      closeSearch(true)
    }
  }

  const hasQuery = Boolean(initialValue)

  return (
    <form
      ref={containerRef}
      className={`search-expand${open ? ' is-open' : ''}${hasQuery && !open ? ' is-active' : ''}`}
      role="search"
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
    >
      <LiquidButton
        ref={toggleRef}
        className="search-expand__toggle"
        aria-label={open ? 'Executar pesquisa' : hasQuery ? `Editar busca: ${initialValue}` : 'Buscar jogo'}
        title={open ? 'Buscar' : 'Buscar jogo'}
        aria-expanded={open}
        aria-controls="nav-search-input"
        disabled={disabled}
        onClick={handleToggleClick}
      >
        <SearchIcon width="17" height="17" />
      </LiquidButton>

      <input
        ref={inputRef}
        id="nav-search-input"
        type="search"
        className="search-expand__input"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        aria-label="Buscar jogos"
        aria-hidden={!open}
        tabIndex={open ? 0 : -1}
        disabled={disabled}
      />

      <LiquidButton
        className="search-expand__clear"
        aria-label={query ? 'Limpar pesquisa' : 'Fechar pesquisa'}
        title={query ? 'Limpar' : 'Fechar (Esc)'}
        aria-hidden={!open}
        tabIndex={open ? 0 : -1}
        onClick={handleClearOrClose}
      >
        <CloseIcon width="14" height="14" />
      </LiquidButton>
    </form>
  )
}