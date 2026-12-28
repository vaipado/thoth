import { BrowserRouter, Routes, Route, Link, NavLink } from 'react-router-dom'
import Home from './pages/Home.jsx'
import GameDetails from './pages/GameDetails.jsx'
import Favorites from './pages/Favorites.jsx'
import NotFound from './pages/NotFound.jsx'
import { BrandMark, MoonIcon, SunIcon } from './components/Icons'
import { useFavorites } from './hooks/useFavorites'
import { useTheme } from './hooks/useTheme'

function Navbar() {
  const { favorites } = useFavorites()
  const { theme, toggle } = useTheme()
  const linkClass = ({ isActive }) => `navbar__link${isActive ? ' is-active' : ''}`

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <Link to="/" className="brand">
          <BrandMark />
          <span>Game Deal Tracker</span>
        </Link>

        <nav className="navbar__nav" aria-label="Principal">
          <NavLink to="/" end className={linkClass}>
            Ofertas
          </NavLink>
          <NavLink to="/favorites" className={linkClass}>
            Favoritos
            {favorites.length > 0 && <span className="navbar__count">{favorites.length}</span>}
          </NavLink>
        </nav>

        <span className="navbar__currency">Preços em dólar (US$)</span>

        <button
          type="button"
          className="icon-btn"
          onClick={toggle}
          aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
          title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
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
