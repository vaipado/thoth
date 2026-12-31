import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { useRequest } from '../hooks/useRequest';
import { useStores } from '../hooks/useStores';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { LiquidWord } from '../components/LiquidWord';
import { LiquidButton } from '../components/LiquidButton';
import GameCard from '../components/GameCard';
import GameCardSkeleton from '../components/GameCardSkeleton';
import Pagination from '../components/Pagination';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import { ThothRing } from '../components/ThothRing';

const DEFAULT_SORT = 'Deal Rating';
const PAGE_SIZE = 60;
const FEATURED_COUNT = 5;

const SORT_LABELS = {
  Price: 'Menor preço',
  Savings: 'Maior desconto',
  Metacritic: 'Nota Metacritic',
  Reviews: 'Avaliações dos usuários',
  Release: 'Lançamento mais recente',
  Title: 'Ordem alfabética',
};

// Resultado de /games?title= convertido para o formato do GameCard.
const searchResultToCard = (game) => ({
  gameID: game.gameID,
  dealID: game.cheapestDealID,
  title: game.external,
  thumb: game.thumb,
  steamAppID: game.steamAppID,
  salePrice: game.cheapest,
  normalPrice: game.cheapest,
  savings: 0,
});

// /deals retorna uma linha por oferta (loja), não por jogo.
// Agrupa por gameID mantendo a posição original no ranking e sempre a oferta mais barata.
function dedupeDealsByGame(deals) {
  const byGame = new Map();
  for (const deal of deals) {
    const key = String(deal.gameID);
    const current = byGame.get(key);
    if (!current) {
      byGame.set(key, { ...deal, offerCount: 1 });
      continue;
    }
    const offerCount = current.offerCount + 1;
    const best = Number(deal.salePrice) < Number(current.salePrice) ? deal : current;
    byGame.set(key, { ...best, offerCount });
  }
  return [...byGame.values()];
}

export default function Home() {
  // Busca, filtros e página vivem na URL: dá para compartilhar, favoritar e usar o botão "voltar".
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const filters = {
    storeID: params.get('storeID') ?? '',
    upperPrice: params.get('upperPrice') ?? '',
    sortBy: params.get('sortBy') ?? DEFAULT_SORT,
    AAA: params.get('AAA') ?? '',
  };
  const page = Math.max(0, parseInt(params.get('page'), 10) || 0);

  const hasActiveFilters = Boolean(
    filters.storeID || filters.upperPrice || filters.AAA || filters.sortBy !== DEFAULT_SORT
  );

  useDocumentTitle(q ? `Busca: ${q}` : null);
  const { storesMap } = useStores();

  const { data, error, loading, reload } = useRequest(
    async (signal) => {
      if (q) {
        const response = await api.get('/games', { params: { title: q }, signal });
        const mapped = response.data.map(searchResultToCard);
        return { items: mapped, rawCount: mapped.length, totalPages: 1 };
      }
      const query = Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== ''));
      const response = await api.get('/deals', { params: { ...query, pageNumber: page }, signal });
      const rawItems = response.data;
      return {
        items: dedupeDealsByGame(rawItems),
        rawCount: rawItems.length,
        totalPages: Number(response.headers['x-total-pages']) || null,
      };
    },
    [q, filters.storeID, filters.upperPrice, filters.sortBy, filters.AAA, page]
  );

  // Grava na URL apenas o que difere do padrão (URL limpa e compartilhável).
  const update = (next) => {
    const clean = Object.entries(next).filter(([key, value]) => {
      if (!value) return false;
      if (key === 'sortBy' && value === DEFAULT_SORT) return false;
      return true;
    });
    setParams(Object.fromEntries(clean));
  };

  const handleClearFilter = (name) => update({ ...filters, [name]: '' });
  const handleReset = () => update({});
  const handlePageChange = (newPage) => {
    update({ ...filters, page: newPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const items = data?.items ?? [];
  const rawCount = data?.rawCount ?? items.length;
  const groupedOffers = Math.max(0, rawCount - items.length);

  // Na home limpa (sem busca, filtros ou paginação), exibe o hero editorial e divide em duas seções.
  const showHero = !q && !hasActiveFilters && page === 0;
  const featuredItems = showHero ? items.slice(0, FEATURED_COUNT) : [];
  const moreItems = showHero ? items.slice(FEATURED_COUNT) : items;

  const activeTags = !q && hasActiveFilters
    ? [
        filters.storeID && {
          key: 'storeID',
          label: storesMap[filters.storeID]?.storeName || `Loja ${filters.storeID}`,
        },
        filters.upperPrice && {
          key: 'upperPrice',
          label: `Até US$ ${filters.upperPrice}`,
        },
        filters.sortBy !== DEFAULT_SORT && {
          key: 'sortBy',
          label: SORT_LABELS[filters.sortBy] || filters.sortBy,
        },
        filters.AAA && {
          key: 'AAA',
          label: 'Apenas AAA',
        },
      ].filter(Boolean)
    : [];

  const resultsText = q
    ? `${items.length} ${items.length === 1 ? 'jogo encontrado' : 'jogos encontrados'}`
    : groupedOffers > 0
      ? `${items.length} ${items.length === 1 ? 'jogo único' : 'jogos únicos'} nesta página (${rawCount} ofertas agrupadas)`
      : `${items.length} ${items.length === 1 ? 'oferta' : 'ofertas'} nesta página`;

  return (
    <section>
      {showHero && (
        <header className="hero">
          <div className="hero__grid">
            <div className="hero__copy">
              <LiquidWord text="THOTH" className="hero__title" style={{ '--i': 0 }} />
            </div>

            <div className="hero__emblem" data-reveal style={{ '--i': 1 }}>
              <ThothRing imageSrc="/logo-thoth2.png" alt="Logo Thoth" />
            </div>
          </div>
        </header>
      )}

      {q && (
        <div className="search-banner">
          <span>
            Exibindo resultados para: <strong>“{q}”</strong>
          </span>
          <LiquidButton className="btn btn--secondary btn--sm" onClick={handleReset}>
            Voltar para ofertas em destaque
          </LiquidButton>
        </div>
      )}

      {activeTags.length > 0 && (
        <div className="active-filters" aria-label="Filtros ativos">
          {activeTags.map((tag) => (
            <LiquidButton
              key={tag.key}
              className="active-chip"
              onClick={() => handleClearFilter(tag.key)}
              title={`Remover filtro: ${tag.label}`}
            >
              <span>{tag.label}</span>
              <span className="active-chip__x" aria-hidden="true">×</span>
            </LiquidButton>
          ))}
          <LiquidButton className="active-filters__clear" onClick={handleReset}>
            Limpar tudo
          </LiquidButton>
        </div>
      )}

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading ? (
        <div className="deals-section" aria-busy="true" aria-label="Carregando ofertas">
          {showHero && <h2 className="deals-section__title">Ofertas em destaque</h2>}
          <div className="deals-grid">
            {Array.from({ length: showHero ? FEATURED_COUNT : 10 }).map((_, index) => (
              <GameCardSkeleton key={index} />
            ))}
          </div>
          {showHero && (
            <>
              <h2 className="deals-section__title">Mais ofertas</h2>
              <div className="deals-grid">
                {Array.from({ length: 10 }).map((_, index) => (
                  <GameCardSkeleton key={index} />
                ))}
              </div>
            </>
          )}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title={q ? 'Nenhum jogo encontrado' : 'Nenhuma oferta com esses critérios'}
          action={
            <LiquidButton className="btn btn--secondary btn--sm" onClick={handleReset}>
              Ver todas as ofertas
            </LiquidButton>
          }
        >
          {q
            ? `Não achamos resultados para “${q}”. Confira a grafia ou tente um nome mais curto.`
            : 'Tente aumentar o preço máximo ou escolher outra loja.'}
        </EmptyState>
      ) : showHero ? (
        <>
          <div className="deals-section">
            <div className="deals-section__head">
              <h2 className="deals-section__title">Ofertas em destaque</h2>
              <span className="deals-section__meta">Valores em dólar (US$)</span>
            </div>
            <div className="deals-grid">
              {featuredItems.map((deal, index) => (
                <GameCard
                  key={deal.dealID || deal.gameID}
                  deal={deal}
                  store={deal.storeID ? storesMap[deal.storeID] : null}
                  eager={index < FEATURED_COUNT}
                />
              ))}
            </div>
          </div>

          {moreItems.length > 0 && (
            <div className="deals-section">
              <div className="deals-section__head">
                <h2 className="deals-section__title">Mais ofertas</h2>
                <p className="results-count" role="status">
                  {resultsText}
                </p>
              </div>
              <div className="deals-grid">
                {moreItems.map((deal) => (
                  <GameCard
                    key={deal.dealID || deal.gameID}
                    deal={deal}
                    store={deal.storeID ? storesMap[deal.storeID] : null}
                  />
                ))}
              </div>
            </div>
          )}

          <Pagination
            page={page}
            totalPages={data.totalPages}
            hasNext={rawCount >= PAGE_SIZE}
            onChange={handlePageChange}
          />
        </>
      ) : (
        <>
          <p className="results-count" role="status">
            {resultsText}
          </p>
          <div className="deals-grid">
            {moreItems.map((deal) => (
              <GameCard
                key={deal.dealID || deal.gameID}
                deal={deal}
                store={deal.storeID ? storesMap[deal.storeID] : null}
              />
            ))}
          </div>

          {!q && (
            <Pagination
              page={page}
              totalPages={data.totalPages}
              hasNext={rawCount >= PAGE_SIZE}
              onChange={handlePageChange}
            />
          )}
        </>
      )}
    </section>
  );
}