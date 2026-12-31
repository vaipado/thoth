import { Link } from 'react-router-dom'
import SafeImage from './SafeImage'
import FavoriteButton from './FavoriteButton'
import { Card3D } from './Card3D'
import { formatPrice, gameImageSources, storeIconUrl } from '../utils/format'

function getScoreClass(score) {
  if (score >= 75) return 'high'
  if (score >= 50) return 'mid'
  return 'low'
}

export default function GameCard({ deal, store, eager = false }) {
  const metacritic = Number(deal.metacriticScore)
  const hasMetacritic = metacritic > 0

  const hasSteamRating = Boolean(deal.steamRatingText)
  const hasSteamPercent = deal.steamRatingPercent != null && deal.steamRatingPercent !== ''
  const steamPercent = Number(deal.steamRatingPercent)

  const extraOffers = Number(deal.offerCount) > 1 ? Number(deal.offerCount) - 1 : 0

  const savingsNum = Number(deal.savings)
  const discount = Number.isFinite(savingsNum) ? Math.round(savingsNum) : 0
  const showOldPrice = Number(deal.normalPrice) > Number(deal.salePrice)

  const storeIcon = storeIconUrl(store)
  const storeLabel = store?.storeName || (deal.storeID ? `Loja ${deal.storeID}` : 'Comparar lojas')

  return (
    <Card3D
      as="article"
      className={`deal-card${deal.isHistoricLow ? ' deal-card--historic' : ''}`}
      maxTilt={8}
      lift={6}
      scale={1.02}
      glareStrength={0.08}
    >
      <div className="deal-card__media-wrap">
        <Link to={`/game/${deal.gameID}`} className="deal-card__media" tabIndex={-1} aria-hidden="true">
          <SafeImage
            sources={gameImageSources(deal.steamAppID, deal.thumb)}
            alt=""
            className="deal-card__img"
            eager={eager}
          />
        </Link>

        {discount > 0 && (
          <span className={`deal-card__pill${deal.isHistoricLow ? ' deal-card__pill--gold' : ''}`}>
            -{discount}%
          </span>
        )}

        <FavoriteButton gameID={deal.gameID} title={deal.title} />
      </div>

      <div className="deal-card__body">
        <div className="deal-card__row">
          <h3 className="deal-card__title" title={deal.title}>
            <Link to={`/game/${deal.gameID}`} className="deal-card__link">
              {deal.title}
            </Link>
          </h3>
          <strong className="deal-card__price">{formatPrice(deal.salePrice)}</strong>
        </div>

        {(showOldPrice || deal.isHistoricLow || hasMetacritic) && (
          <div className="deal-card__sub">
            <div className="deal-card__sub-left">
              {showOldPrice && <span className="deal-card__old">{formatPrice(deal.normalPrice)}</span>}
              {deal.isHistoricLow && <span className="historic-pill">Histórico</span>}
            </div>

            {hasMetacritic && (
              <span className="deal-card__mc" title={`Nota ${metacritic} no Metacritic`}>
                <span className={`score-dot score-dot--${getScoreClass(metacritic)}`} aria-hidden="true" />
                {metacritic}
              </span>
            )}
          </div>
        )}

        <div className="deal-card__footer">
          <span className="deal-card__store" title={storeLabel}>
            {storeIcon && <img src={storeIcon} alt="" className="deal-card__store-icon" loading="lazy" />}
            <span className="deal-card__store-name">{storeLabel}</span>
          </span>

          {extraOffers > 0 ? (
            <span
              className="deal-card__extra"
              title={`Mais ${extraOffers} ${extraOffers === 1 ? 'oferta encontrada' : 'ofertas encontradas'} nesta página — abra para comparar`}
            >
              +{extraOffers} {extraOffers === 1 ? 'oferta' : 'ofertas'}
            </span>
          ) : (
            hasSteamRating &&
            hasSteamPercent && (
              <span
                className="deal-card__extra"
                title={
                  Number(deal.steamRatingCount) > 0
                    ? `${deal.steamRatingText} (${deal.steamRatingCount} avaliações na Steam)`
                    : deal.steamRatingText
                }
              >
                {steamPercent}%
              </span>
            )
          )}
        </div>
      </div>
    </Card3D>
  )
}