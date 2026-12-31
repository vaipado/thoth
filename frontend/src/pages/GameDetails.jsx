import { useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../services/api'
import { useRequest } from '../hooks/useRequest'
import { useStores } from '../hooks/useStores'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import {
  dealRedirectUrl,
  formatPrice,
  formatUnixDate,
  gameImageSources,
  storeIconUrl,
} from '../utils/format'
import { LiquidButton } from '../components/LiquidButton'
import SafeImage from '../components/SafeImage'
import FavoriteButton from '../components/FavoriteButton'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import { ArrowLeftIcon, ExternalIcon, SparkIcon } from '../components/Icons'

export default function GameDetails() {
  const { id } = useParams()
  const { storesMap } = useStores()

  const { data: game, error, loading, reload } = useRequest(
    async (signal) => (await api.get(`/games/${id}`, { signal })).data,
    [id]
  )

  useDocumentTitle(game?.info?.title)

  // Ofertas ordenadas do menor para o maior preço.
  const deals = useMemo(
    () => [...(game?.deals ?? [])].sort((a, b) => Number(a.price) - Number(b.price)),
    [game]
  )

  const back = (
    <Link to="/" className="back-link">
      <ArrowLeftIcon />
      Voltar para ofertas
    </Link>
  )

  if (loading) {
    return (
      <div className="details-page" aria-busy="true" aria-label="Carregando detalhes">
        {back}
        <div className="skeleton" style={{ height: 280, borderRadius: 16 }} />
        <div className="deal-list" style={{ marginTop: 32 }}>
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="skeleton" style={{ height: 88, borderRadius: 12 }} />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="details-page">
        {back}
        <ErrorState message={error} onRetry={reload} />
      </div>
    )
  }

  const { info, cheapestPriceEver } = game
  const sources = gameImageSources(info.steamAppID, info.thumb)
  const rawLowestEver = cheapestPriceEver?.price
  const lowestEver = rawLowestEver != null && rawLowestEver !== '' ? Number(rawLowestEver) : NaN
  const lowestDate = formatUnixDate(cheapestPriceEver?.date)
  const bestPrice = deals.length ? Number(deals[0].price) : null
  const maxPrice = deals.length ? Number(deals[deals.length - 1].price) : 0
  const atHistoricLow = bestPrice != null && Number.isFinite(lowestEver) && bestPrice <= lowestEver

  return (
    <div className="details-page">
      {back}

      <div className="game-hero">
        {(info.thumb || sources[0]) && (
          <span
            className="game-hero__backdrop"
            style={{ backgroundImage: `url("${info.thumb || sources[0]}")` }}
            aria-hidden="true"
          />
        )}

        <div className="game-hero__media">
          <SafeImage sources={sources} alt={info.title} className="game-hero__img" eager />
        </div>

        <div className="game-hero__info">
          <h1 className="game-hero__title">{info.title}</h1>

          <div className="price-tiles">
            {bestPrice != null && (
              <div className="price-tile price-tile--now">
                <small>Melhor preço agora</small>
                <strong>{formatPrice(bestPrice)}</strong>
                {atHistoricLow && (
                  <span className="historic-seal">
                    <SparkIcon width="12" height="12" />
                    Menor preço histórico
                  </span>
                )}
              </div>
            )}

            {Number.isFinite(lowestEver) && (
              <div className="price-tile price-tile--ever">
                <small>Menor preço histórico</small>
                <strong>{formatPrice(lowestEver)}</strong>
                {lowestDate && <span>registrado em {lowestDate}</span>}
              </div>
            )}
          </div>

          <div className="game-hero__actions">
            <FavoriteButton gameID={id} title={info.title} variant="hero" />
            {info.steamAppID && (
              <LiquidButton
                as="a"
                className="btn btn--secondary btn--sm"
                href={`https://store.steampowered.com/app/${encodeURIComponent(info.steamAppID)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Ver na Steam
                <ExternalIcon />
              </LiquidButton>
            )}
          </div>
        </div>
      </div>

      <div className="section-head">
        <h2 className="deals-section__title">Comparação de preços atuais</h2>
        <p className="section-note">
          Valores em dólares americanos (US$) de lojas internacionais — não refletem preços regionais do Brasil.
          A barra compara o preço de cada loja com a oferta mais cara.
        </p>
      </div>

      {deals.length === 0 ? (
        <EmptyState title="Sem ofertas ativas">Nenhuma loja tem este jogo em oferta no momento.</EmptyState>
      ) : (
        <ul className="deal-list">
          {deals.map((deal, index) => {
            const store = storesMap[deal.storeID]
            const savings = Number(deal.savings)
            const icon = storeIconUrl(store)
            const isBest = index === 0
            const width = maxPrice > 0 ? Math.max(6, (Number(deal.price) / maxPrice) * 100) : 100

            return (
              <li key={deal.dealID} className={`deal${isBest ? ' deal--best' : ''}`}>
                <div className="deal__main">
                  <div className="deal__store">
                    {icon && <img src={icon} alt="" className="deal__icon" loading="lazy" />}
                    <div className="deal__meta">
                      <strong className="deal__name">
                        {store ? store.storeName : `Loja ID: ${deal.storeID}`}
                        {isBest && deals.length > 1 && <span className="tag-best">Melhor preço</span>}
                      </strong>
                      <p className="deal__discount">
                        {savings > 0 ? `Desconto de ${Math.round(savings)}%` : 'Preço cheio'}
                      </p>
                    </div>
                  </div>
                  <div className="deal__bar" aria-hidden="true">
                    <span style={{ '--w': `${width}%` }} />
                  </div>
                </div>

                <div className="deal__action">
                  <div className="deal__prices">
                    <strong className="deal__price">{formatPrice(deal.price)}</strong>
                    {savings > 0 && <span className="deal__old">{formatPrice(deal.retailPrice)}</span>}
                  </div>
                  <LiquidButton
                    as="a"
                    href={dealRedirectUrl(deal.dealID)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`btn btn--sm ${isBest ? 'btn--primary' : 'btn--secondary'}`}
                  >
                    Ir para Loja
                    <ExternalIcon />
                  </LiquidButton>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}