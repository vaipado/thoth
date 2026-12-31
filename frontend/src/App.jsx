import { useEffect, useRef, useState } from 'react'
import { BrowserRouter, Routes, Route, Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import Home from './pages/Home.jsx'
import GameDetails from './pages/GameDetails.jsx'
import Favorites from './pages/Favorites.jsx'
import NotFound from './pages/NotFound.jsx'
import SearchBar from './components/SearchBar.jsx'
import FilterBar from './components/FilterBar.jsx'
import { LiquidButton } from './components/LiquidButton.jsx'
import { HeartIcon, MoonIcon, SunIcon } from './components/Icons'
import { useFavorites } from './hooks/useFavorites'
import { useStores } from './hooks/useStores'
import { useTheme } from './hooks/useTheme'

const DEFAULT_SORT = 'Deal Rating'

function FilterSlidersIcon({ width = 17, height = 17 }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="7" y1="12" x2="17" y2="12" />
      <line x1="10" y1="18" x2="14" y2="18" />
    </svg>
  )
}

function Navbar() {
  const { favorites } = useFavorites()
  const { theme, toggle } = useTheme()
  const { stores } = useStores()
  const navigate = useNavigate()
  const location = useLocation()
  const [params, setParams] = useSearchParams()

  const [filterOpen, setFilterOpen] = useState(false)

  const headerRef = useRef(null)
  const filterBtnRef = useRef(null)

  const isHome = location.pathname === '/'
  const onFavorites = location.pathname === '/favorites'
  const q = isHome ? (params.get('q') ?? '') : ''

  const filters = {
    storeID: params.get('storeID') ?? '',
    upperPrice: params.get('upperPrice') ?? '',
    sortBy: params.get('sortBy') ?? DEFAULT_SORT,
    AAA: params.get('AAA') ?? '',
  }

  const activeFilterCount = isHome && !q
    ? (filters.storeID ? 1 : 0)
      + (filters.upperPrice ? 1 : 0)
      + (filters.AAA ? 1 : 0)
      + (filters.sortBy !== DEFAULT_SORT ? 1 : 0)
    : 0

  const showFilterBtn = isHome && !q
  const isFilterOpen = filterOpen && showFilterBtn

  // Fecha o popover de filtros ao clicar fora do header ou pressionar Esc.
  useEffect(() => {
    if (!isFilterOpen) return

    const handlePointerDown = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setFilterOpen(false)
      }
    }

    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return
      setFilterOpen(false)
      filterBtnRef.current?.focus()
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isFilterOpen])

  const closeAll = () => {
    setFilterOpen(false)
  }

  const handleToggleFilter = () => {
    setFilterOpen((prev) => !prev)
  }

  const handleSearch = (term) => {
    setFilterOpen(false)
    if (!term) {
      navigate('/')
      return
    }
    navigate(`/?q=${encodeURIComponent(term)}`)
  }

  const handleFilterChange = (name, value) => {
    const next = { ...filters, [name]: value }
    const clean = {}
    if (next.storeID) clean.storeID = next.storeID
    if (next.upperPrice) clean.upperPrice = next.upperPrice
    if (next.AAA) clean.AAA = next.AAA
    if (next.sortBy && next.sortBy !== DEFAULT_SORT) clean.sortBy = next.sortBy
    setParams(clean)
  }

  const handleFilterReset = () => {
    setParams({})
  }

  return (
    <header ref={headerRef} className="navbar">
      <div className="navbar__inner">
        <Link to="/" className="brand" aria-label="Thoth — Início" onClick={closeAll}>
          <span className="brand__name">Thoth</span>
          <span className="brand__sep" aria-hidden="true">/</span>
          <span className="brand__sub">Comparador de Jogos</span>
        </Link>

        <div className="navbar__actions">
          <SearchBar
            initialValue={q}
            onSearch={handleSearch}
            onOpen={() => setFilterOpen(false)}
          />

          {showFilterBtn && (
            <div className="filter-anchor">
              <LiquidButton
                ref={filterBtnRef}
                className={`nav-circle${isFilterOpen || activeFilterCount > 0 ? ' is-active' : ''}`}
                onClick={handleToggleFilter}
                aria-expanded={isFilterOpen}
                aria-controls="nav-filter-popover"
                aria-label={
                  activeFilterCount > 0
                    ? `Filtros (${activeFilterCount} ativos)`
                    : 'Filtrar ofertas'
                }
                title="Filtrar ofertas"
                badge={
                  activeFilterCount > 0 && (
                    <span className="nav-circle__badge">{activeFilterCount}</span>
                  )
                }
              >
                <FilterSlidersIcon />
              </LiquidButton>

              <div
                id="nav-filter-popover"
                className={`filter-popover${isFilterOpen ? ' is-open' : ''}`}
                role="dialog"
                aria-label="Filtros de ofertas"
                inert={!isFilterOpen}
              >
                <FilterBar
                  filters={filters}
                  stores={stores}
                  onFilterChange={handleFilterChange}
                  onReset={handleFilterReset}
                  onClose={() => {
                    setFilterOpen(false)
                    filterBtnRef.current?.focus()
                  }}
                  hasActiveFilters={activeFilterCount > 0}
                />
              </div>
            </div>
          )}

          <LiquidButton
            as={NavLink}
            to="/favorites"
            className={`nav-heart${onFavorites ? ' is-active' : ''}`}
            aria-label={favorites.length > 0 ? `Favoritos (${favorites.length})` : 'Favoritos'}
            title="Favoritos"
            onClick={closeAll}
            badge={favorites.length > 0 && <span className="nav-heart__count">{favorites.length}</span>}
          >
            <HeartIcon width="19" height="19" />
          </LiquidButton>

          <LiquidButton
            className="nav-circle"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
            title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
          >
            {theme === 'dark' ? <SunIcon width="17" height="17" /> : <MoonIcon width="17" height="17" />}
          </LiquidButton>
        </div>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <p>
          Preços em dólares americanos (US$) de lojas internacionais. Não refletem preços regionais do Brasil e
          podem mudar a qualquer momento.
        </p>
        <p>
          Dados fornecidos pela{' '}
          <a href="https://www.cheapshark.com/" target="_blank" rel="noopener noreferrer">
            CheapShark
          </a>
          .
        </p>
      </div>
    </footer>
  )
}

function App() {
  return (
    <BrowserRouter>
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      <Navbar />

      <main id="conteudo" className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/game/:id" element={<GameDetails />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
    </BrowserRouter>
  )
}

export default App