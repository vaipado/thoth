import { useState } from 'react'
import { CloseIcon, SearchIcon } from './Icons'

// Use `key={valorInicial}` no pai para ressincronizar o campo quando a URL mudar.
export default function SearchBar({ initialValue = '', onSearch, onClear }) {
  const [searchTerm, setSearchTerm] = useState(initialValue)

  const handleSubmit = (e) => {
    e.preventDefault()
    const term = searchTerm.trim()
    if (term) onSearch(term)
  }

  const handleClear = () => {
    setSearchTerm('')
    onClear?.()
  }

  return (
    <form onSubmit={handleSubmit} className="search-bar" role="search">
      <label htmlFor="search-input" className="sr-only">
        Buscar jogo pelo título
      </label>
      <div className="search-bar__field">
        <SearchIcon className="icon search-bar__icon" />
        <input
          id="search-input"
          type="search"
          className="search-bar__input"
          placeholder="Buscar jogo pelo título..."
          value={searchTerm}
          maxLength={100}
          autoComplete="off"
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        {searchTerm && (
          <button type="button" className="search-bar__clear" aria-label="Limpar busca" onClick={handleClear}>
            <CloseIcon width="16" height="16" />
          </button>
        )}
      </div>
      <button type="submit" className="btn btn--primary" aria-label="Pesquisar" disabled={!searchTerm.trim()}>
        <SearchIcon />
        <span>Pesquisar</span>
      </button>
    </form>
  )
}
