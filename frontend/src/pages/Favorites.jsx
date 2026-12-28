import { Link } from 'react-router-dom'
import api from '../services/api'
import { useRequest } from '../hooks/useRequest'
import { useFavorites } from '../hooks/useFavorites'
import { useStores } from '../hooks/useStores'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { gameToCard } from '../utils/format'
import GameCard from '../components/GameCard'
import GameCardSkeleton from '../components/GameCardSkeleton'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'

const MAX_IDS_PER_REQUEST = 25

export default function Favorites() {
  useDocumentTitle('Favoritos')
  const { favorites } = useFavorites()
  const { storesMap } = useStores()

  // Os dados são buscados sempre que a lista de IDs mudar; remover um favorito
  // some da tela imediatamente (filtrado abaixo) sem esperar nova requisição.
  const key = [...favorites].sort().join(',')
  const { data, error, loading, reload } = useRequest(
    async (signal) => {
      const ids = key ? key.split(',') : []
      const chunks = []
      for (let i = 0; i < ids.length; i += MAX_IDS_PER_REQUEST) {
        chunks.push(ids.slice(i, i + MAX_IDS_PER_REQUEST))
      }
      const responses = await Promise.all(
        chunks.map((chunk) => api.get('/games', { params: { ids: chunk.join(',') }, signal }))
      )
      return Object.assign({}, ...responses.map((r) => r.data))
    },
    [key]
  )

  const cards = favorites.map((id) => (data?.[id] ? gameToCard(id, data[id]) : null)).filter(Boolean)

  return (
    <section>
      <h1 className="page-title">Meus favoritos</h1>
      <p className="page-lead">
        Salvos neste navegador. Mostramos o melhor preço atual de cada jogo e avisamos quando está no menor preço
        histórico.
      </p>

      <div style={{ marginTop: 28 }}>
        {favorites.length === 0 ? (
          <EmptyState
            title="Nenhum favorito ainda"
            action={
              <Link to="/" className="btn btn--primary btn--sm">
                Explorar ofertas
              </Link>
            }
          >
            Toque no coração de um jogo para acompanhar o preço dele aqui.
          </EmptyState>
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : loading ? (
          <div className="deals-grid" aria-busy="true">
            {favorites.slice(0, 8).map((id) => (
              <GameCardSkeleton key={id} />
            ))}
          </div>
        ) : (
          <div className="deals-grid">
            {cards.map((deal) => (
              <GameCard key={deal.gameID} deal={deal} store={storesMap[deal.storeID]} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
