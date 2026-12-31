import { LiquidButton } from './LiquidButton'

const PRICE_STEPS = ['5', '15', '30', '50']

function CloseIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

export default function FilterBar({
  filters,
  stores,
  onFilterChange,
  onReset,
  onClose,
  hasActiveFilters,
}) {
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    onFilterChange(name, type === 'checkbox' ? (checked ? '1' : '') : value)
  }

  return (
    <div className="filter-popover__content">
      <div className="filter-popover__head">
        <span className="filter-popover__title">Filtros</span>
        <div className="filter-popover__actions">
          <LiquidButton
            className="filter-popover__clear"
            onClick={onReset}
            disabled={!hasActiveFilters}
          >
            Limpar
          </LiquidButton>
          {onClose && (
            <LiquidButton
              className="filter-popover__close"
              onClick={onClose}
              aria-label="Fechar filtros"
              title="Fechar (Esc)"
            >
              <CloseIcon />
            </LiquidButton>
          )}
        </div>
      </div>

      <div className="filter-popover__body">
        <div className="filter-field">
          <label className="filter-field__label" htmlFor="filter-store">
            Loja
          </label>
          <div className="select">
            <select
              id="filter-store"
              name="storeID"
              value={filters.storeID}
              onChange={handleChange}
            >
              <option value="">Todas as lojas</option>
              {stores.map((store) => (
                <option key={store.storeID} value={store.storeID}>
                  {store.storeName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="filter-field">
          <span className="filter-field__label">Preço máximo (US$)</span>
          <div className="chips chips--grid" role="group" aria-label="Preço máximo em dólares">
            {PRICE_STEPS.map((step) => (
              <LiquidButton
                key={step}
                className="chip"
                aria-label={`Até US$ ${step}`}
                aria-pressed={filters.upperPrice === step}
                onClick={() => onFilterChange('upperPrice', filters.upperPrice === step ? '' : step)}
              >
                US$ {step}
              </LiquidButton>
            ))}
          </div>
        </div>

        <div className="filter-field">
          <label className="filter-field__label" htmlFor="filter-sort">
            Ordenar por
          </label>
          <div className="select">
            <select
              id="filter-sort"
              name="sortBy"
              value={filters.sortBy}
              onChange={handleChange}
            >
              <option value="Deal Rating">Melhor avaliação</option>
              <option value="Price">Menor preço</option>
              <option value="Savings">Maior desconto</option>
              <option value="Metacritic">Nota Metacritic</option>
              <option value="Reviews">Avaliações dos usuários</option>
              <option value="Release">Lançamento mais recente</option>
              <option value="Title">Ordem alfabética</option>
            </select>
          </div>
        </div>

        <label className="switch switch--row" title="Mostrar apenas jogos AAA">
          <span>Apenas jogos AAA</span>
          <span className="switch__control">
            <input
              type="checkbox"
              role="switch"
              name="AAA"
              checked={filters.AAA === '1'}
              onChange={handleChange}
            />
            <span className="switch__track" aria-hidden="true" />
          </span>
        </label>
      </div>
    </div>
  )
}