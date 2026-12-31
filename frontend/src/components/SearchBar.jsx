import { useRef, useState } from 'react'
import { LiquidButton } from './LiquidButton'

function MagnifierIcon({ className }) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <line x1="20" y1="20" x2="16.2" y2="16.2" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

export default function SearchBar({ initialValue = '', onSearch, onClose, inputRef }) {
  const [value, setValue] = useState(initialValue)
  const localRef = useRef(null)
  const resolvedRef = inputRef ?? localRef

  const handleSubmit = (e) => {
    e.preventDefault()
    onSearch(value.trim())
  }

  const handleClear = () => {
    setValue('')
    resolvedRef.current?.focus()
  }

  return (
    <div className="search-drawer__row">
      <form className="search-bar" role="search" onSubmit={handleSubmit}>
        <div className="search-bar__field">
          <MagnifierIcon className="search-bar__icon" />
          <input
            ref={resolvedRef}
            id="nav-search-input"
            type="search"
            className="search-bar__input"
            placeholder="Buscar jogo pelo título..."
            aria-label="Buscar jogo pelo título"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoComplete="off"
          />
          {value && (
            <LiquidButton
              className="search-bar__clear"
              onClick={handleClear}
              aria-label="Limpar texto da busca"
            >
              <CloseIcon />
            </LiquidButton>
          )}
        </div>

        <LiquidButton type="submit" className="btn btn--primary btn--sm">
          <MagnifierIcon />
          <span className="btn__label">Pesquisar</span>
        </LiquidButton>
      </form>

      {onClose && (
        <LiquidButton
          className="search-drawer__close"
          onClick={onClose}
          aria-label="Fechar busca"
          title="Fechar (Esc)"
        >
          <CloseIcon />
        </LiquidButton>
      )}
    </div>
  )
}