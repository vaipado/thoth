import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { useRequest } from '../hooks/useRequest';
import { useStores } from '../hooks/useStores';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import GameCard from '../components/GameCard';
import GameCardSkeleton from '../components/GameCardSkeleton';
import SearchBar from '../components/SearchBar';
import FilterBar from '../components/FilterBar';
import Pagination from '../components/Pagination';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import FeaturedDeal from '../components/FeaturedDeal';

const DEFAULT_SORT = 'Deal Rating';
const PAGE_SIZE = 60;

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
  const { stores, storesMap } = useStores();

  const { data, error, loading, reload } = useRequest(
    async (signal) => {
      if (q) {
        const response = await api.get('/games', { params: { title: q }, signal });
        return { items: response.data.map(searchResultToCard), totalPages: 1 };
      }
      const query = Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== ''));
      const response = await api.get('/deals', { params: { ...query, pageNumber: page }, signal });
      return {
        items: response.data,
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

  const handleSearch = (term) => update({ q: term });
  const handleFilterChange = (name, value) => update({ ...filters, [name]: value });
  const handleReset = () => update({});
  const handlePageChange = (newPage) => {
    update({ ...filters, page: newPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const items = data?.items ?? [];

  // Sem busca, filtros ou paginação, a home abre com o hero e uma oferta em destaque.
  const showHero = !q && !hasActiveFilters && page === 0;
  const featured = showHero && !loading && !error ? items[0] : null;
  const gridItems = featured ? items.slice(1) : items;

  const quickFilters = [
    { label: 'Até US$ 5', patch: { upperPrice: '5' } },
    { label: 'Maior desconto', patch: { sortBy: 'Savings' } },
    { label: 'Só jogos AAA', patch: { AAA: '1' } },
  ];

  return (
    <section>
      {showHero ? (
        <div className="hero">
          <div className="hero__grid">
            <div>
              <h1 className="hero__title" data-reveal style={{ '--i': 0 }}>
                O menor preço do jogo que você quer
              </h1>
              <p className="hero__lead" data-reveal style={{ '--i': 1 }}>
                Comparamos dezenas de lojas e mostramos onde cada jogo está mais barato agora.
              </p>
              <div className="hero__search" data-reveal style={{ '--i': 2 }}>
                <SearchBar key={q} initialValue={q} onSearch={handleSearch} />
              </div>
              <div className="hero__quick" data-reveal style={{ '--i': 3 }}>
                <span className="hero__quick-label">Atalhos:</span>
                {quickFilters.map(({ label, patch }) => (
                  <button
                    key={label}
                    type="button"
                    className="chip"
                    onClick={() => update({ ...filters, ...patch })}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {featured ? (
              <FeaturedDeal deal={featured} store={featured.storeID ? storesMap[featured.storeID] : null} />
            ) : (
              <div className="hero__ticket" aria-hidden="true">
                <GameCardSkeleton />
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="compact-head">
          <SearchBar key={q} initialValue={q} onSearch={handleSearch} onClear={q ? handleReset : undefined} />
        </div>
      )}

      {!q && (
        <FilterBar
          filters={filters}
          stores={stores}
          onFilterChange={handleFilterChange}
          onReset={handleReset}
          hasActiveFilters={hasActiveFilters}
        />
      )}

      {q && (
        <div className="search-banner">
          <span>
            Exibindo resultados para: <strong>“{q}”</strong>
          </span>
          <button type="button" className="btn btn--secondary btn--sm" onClick={handleReset}>
            Voltar para ofertas em destaque
          </button>
        </div>
      )}

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading ? (
        <div className="deals-grid" aria-busy="true" aria-label="Carregando ofertas">
          {Array.from({ length: showHero ? 11 : 12 }).map((_, index) => (
            <GameCardSkeleton key={index} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title={q ? 'Nenhum jogo encontrado' : 'Nenhuma oferta com esses critérios'}
          action={
            <button type="button" className="btn btn--secondary btn--sm" onClick={handleReset}>
              Ver todas as ofertas
            </button>
          }
        >
          {q ? `Não achamos resultados para “${q}”. Confira a grafia ou tente um nome mais curto.` : 'Tente aumentar o preço máximo ou escolher outra loja.'}
        </EmptyState>
      ) : (
        <>
          <p className="results-count" role="status">
            {q ? `${items.length} jogo(s) encontrado(s)` : `${items.length} ofertas nesta página`}
          </p>
          <div className="deals-grid">
            {gridItems.map((deal) => (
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
              hasNext={items.length >= PAGE_SIZE}
              onChange={handlePageChange}
            />
          )}
        </>
      )}
    </section>
  );
}
