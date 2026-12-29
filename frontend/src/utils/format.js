import { API_BASE } from '../config'

const usd = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'USD' });

export function formatPrice(value) {
  const n = Number(value);
  return Number.isFinite(n) ? usd.format(n) : '—';
}

export function formatUnixDate(seconds) {
  if (!seconds) return null;
  return new Date(seconds * 1000).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

export function storeIconUrl(store) {
  return store?.images?.icon ? `https://www.cheapshark.com${store.images.icon}` : null;
}

/** Imagem principal: capa da Steam (alta resolução) quando há steamAppID; senão a miniatura da CheapShark. */
export function gameImageSources(steamAppID, thumb) {
  const steam = steamAppID && Number(steamAppID) > 0
    ? `https://cdn.cloudflare.steamstatic.com/steam/apps/${encodeURIComponent(steamAppID)}/header.jpg`
    : null
  return [steam, thumb].filter(Boolean)
}

export function savingsAmount(normalPrice, salePrice) {
  const diff = Number(normalPrice) - Number(salePrice)
  return Number.isFinite(diff) && diff > 0 ? diff : 0
}

/**
 * Link do botão "Ir para Loja". Passa pelo nosso backend, que resolve a URL real da oferta
 * e redireciona direto para a página do jogo na loja (sem página intermediária).
 */
export function dealRedirectUrl(dealID) {
  return `${API_BASE.replace(/\/$/, '')}/deals/redirect?dealID=${encodeURIComponent(dealID)}`
}

/** Converte um item de /games?ids= ou /games/:id para o formato usado pelo GameCard. */
export function gameToCard(gameID, game) {
  const best = [...(game.deals || [])].sort((a, b) => Number(a.price) - Number(b.price))[0];
  if (!best) return null;
  const rawLowest = game.cheapestPriceEver?.price;
  const lowest = rawLowest != null && rawLowest !== '' ? Number(rawLowest) : NaN;

  return {
    gameID,
    dealID: best.dealID,
    title: game.info.title,
    thumb: game.info.thumb,
    steamAppID: game.info.steamAppID,
    salePrice: best.price,
    normalPrice: best.retailPrice,
    savings: best.savings,
    storeID: best.storeID,
    isHistoricLow: Number.isFinite(lowest) && Number(best.price) <= lowest,
  };
}