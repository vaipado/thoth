import { Link } from 'react-router-dom'
import SafeImage from './SafeImage'
import FavoriteButton from './FavoriteButton'
import { SparkIcon } from './Icons'
import { formatPrice, gameImageSources, savingsAmount, storeIconUrl } from '../utils/format'

function getScoreClass(score) {
  if (score >= 75) return 'high'
  if (score >= 50) return 'mid'
  return 'low'
}

export default function GameCard({ deal, store, featured = false }) {
  const metacritic = Number(deal.metacriticScore)
  const hasMetacritic = metacritic > 0

  const hasSteamRating = Boolean(deal.steamRatingText)
  const hasSteamPercent = deal.steamRatingPercent != null && deal.steamRatingPercent !== ''
  const steamPercent = Number(deal.steamRatingPercent)

  const savings = Number(deal.savings)
  const saved = savingsAmount(deal.normalPrice, deal.salePrice)
  const storeIcon = storeIconUrl(store)

  // Move o brilho do ingresso junto com o ponteiro
  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }

  return (
    <div
      className={`ticket-wrap${featured ? ' ticket-wrap--featured' : ''}`}
      onPointerMove={handlePointerMove}
    >
      <Link to={`/game/${deal.gameID}`} className="ticket">
        <div className="ticket__media">
          <SafeImage
            sources={gameImageSources(deal.steamAppID, deal.thumb)}
            alt={deal.title}
            className="ticket__img"
            eager={featured}
          />
          {savings > 0 && (
            <span className={`sticker${savings >= 75 ? ' sticker--hot' : ''}`}>-{Math.round(savings)}%</span>
          )}
          {deal.isHistoricLow && (
            <span className="seal">
              <SparkIcon width="12" height="12" />
              Menor preço histórico
            </span>
          )}
        </div>

        <div className="ticket__body">
          <h3 className="ticket__title" title={deal.title}>
            {deal.title}
          </h3>

          {store && (
            <div className="ticket__store">
              {storeIcon && <img src={storeIcon} alt="" loading="lazy" />}
              <span>{store.storeName}</span>
            </div>
          )}

          {(hasMetacritic || hasSteamRating) && (
            <div className="ticket__scores">
              {hasMetacritic && (
                <span className={`score score--${getScoreClass(metacritic)}`} title="Nota no Metacritic">
                  Metacritic {metacritic}
                </span>
              )}
              {hasSteamRating && (
                <span
                  className={`score score--${hasSteamPercent ? getScoreClass(steamPercent) : 'neutral'}`}
                  title={
                    Number(deal.steamRatingCount) > 0
                      ? `${deal.steamRatingCount} avaliações na Steam`
                      : 'Avaliação na Steam'
                  }
                >
                  Steam: {deal.steamRatingText}
                  {hasSteamPercent ? ` (${steamPercent}%)` : ''}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="ticket__stub">
          <div className="ticket__price-block">
            <span className="ticket__old">{savings > 0 ? formatPrice(deal.normalPrice) : ''}</span>
            <span className="ticket__price">{formatPrice(deal.salePrice)}</span>
          </div>
          <span className="ticket__save">
            {saved > 0 ? (
              <>
                Você economiza
                <b>{formatPrice(saved)}</b>
              </>
            ) : (
              <>Menor preço atual</>
            )}
          </span>
        </div>
      </Link>

      <FavoriteButton gameID={deal.gameID} title={deal.title} />
    </div>
  )
}
