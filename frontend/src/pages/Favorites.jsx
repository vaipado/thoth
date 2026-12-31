import { Link } from 'react-router-dom'
import api from '../services/api'
import { useRequest } from '../hooks/useRequest'
import { useFavorites } from '../hooks/useFavorites'
import { useStores } from '../hooks/useStores'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { gameToCard } from '../utils/format'
import { LiquidButton } from '../components/LiquidButton'
import GameCard from '../components/GameCard'
import GameCardSkeleton from '../components/GameCardSkeleton'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'

const MAX_IDS_PER_REQUEST = 25

export default function Favorites() {
  useDocumentTitle('Favoritos')
  const { favorites, toggleFavorite } = useFavorites()
  const { storesMap } = useStores()

  // Remove um favorito da tela na hora usando os dados já carregados.
  const key = [...favorites].sort().join(',')
  const { data, error, loading, reload } = useRequest(
    async (signal) => {
      const ids = key ? key.split(',') : []
      if (ids.length === 0) return null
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
  const cardIds = new Set(cards.map((card) => card.gameID))
  const unavailableIds = !loading && !error && data
    ? favorites.filter((id) => !cardIds.has(id))
    : []

  const renderUnavailableButtons = () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
      {unavailableIds.map((id) => (
        <LiquidButton
          key={id}
          className="btn btn--secondary btn--sm"
          onClick={() => toggleFavorite(id)}
        >
          Remover {data?.[id]?.info?.title || `jogo #${id}`}
        </LiquidButton>
      ))}
    </div>
  )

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
              <LiquidButton as={Link} to="/" className="btn btn--primary btn--sm">
                Explorar ofertas
              </LiquidButton>
            }
          >
            Toque no coração de um jogo para acompanhar o preço dele aqui.
          </EmptyState>
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : loading && !data ? (
          <div className="deals-grid" aria-busy="true">
            {favorites.slice(0, 8).map((id) => (
              <GameCardSkeleton key={id} />
            ))}
          </div>
        ) : cards.length === 0 ? (
          <EmptyState
            title="Sem ofertas ativas nos favoritos"
            action={
              <div style={{ display: 'grid', justifyItems: 'center', gap: 12 }}>
                {unavailableIds.length > 0 && renderUnavailableButtons()}
                <LiquidButton as={Link} to="/" className="btn btn--primary btn--sm">
                  Explorar ofertas
                </LiquidButton>
              </div>
            }
          >
            Nenhum dos jogos salvos tem oferta ativa na CheapShark no momento.
          </EmptyState>
        ) : (
          <>
            <div className="deals-grid">
              {cards.map((deal) => (
                <GameCard key={deal.gameID} deal={deal} store={storesMap[deal.storeID]} />
              ))}
            </div>

            {unavailableIds.length > 0 && (
              <div style={{ marginTop: 24, display: 'grid', justifyItems: 'start', gap: 10 }}>
                <p className="page-lead">
                  {unavailableIds.length} favorito(s) sem oferta ativa no momento:
                </p>
                {renderUnavailableButtons()}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}