import { useFavorites } from '../hooks/useFavorites'
import { HeartIcon } from './Icons'

export default function FavoriteButton({ gameID, title, variant = 'card' }) {
  const { isFavorite, toggleFavorite } = useFavorites()
  const active = isFavorite(gameID)
  const label = active ? `Remover ${title} dos favoritos` : `Adicionar ${title} aos favoritos`

  return (
    <button
      type="button"
      className={`fav-btn fav-btn--${variant}${active ? ' is-active' : ''}`}
      aria-pressed={active}
      aria-label={label}
      title={active ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
      onClick={() => toggleFavorite(gameID)}
    >
      <HeartIcon />
      {variant === 'hero' && <span>{active ? 'Nos favoritos' : 'Favoritar'}</span>}
    </button>
  )
}
