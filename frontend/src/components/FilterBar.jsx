const PRICE_STEPS = ['5', '15', '30', '50']

export default function FilterBar({ filters, stores, onFilterChange, onReset, hasActiveFilters }) {
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    onFilterChange(name, type === 'checkbox' ? (checked ? '1' : '') : value)
  }

  return (
    <div className="toolbar" role="group" aria-label="Filtros de ofertas">
      <div className="select">
        <select name="storeID" aria-label="Filtrar por loja" value={filters.storeID} onChange={handleChange}>
          <option value="">Todas as lojas</option>
          {stores.map((store) => (
            <option key={store.storeID} value={store.storeID}>
              {store.storeName}
            </option>
          ))}
        </select>
      </div>

      <div className="chips" role="group" aria-label="Preço máximo (US$)">
        {PRICE_STEPS.map((step) => (
          <button
            key={step}
            type="button"
            className="chip"
            aria-pressed={filters.upperPrice === step}
            onClick={() => onFilterChange('upperPrice', filters.upperPrice === step ? '' : step)}
          >
            Até US$ {step}
          </button>
        ))}
      </div>

      <div className="select">
        <select name="sortBy" aria-label="Ordenar por" value={filters.sortBy} onChange={handleChange}>
          <option value="Deal Rating">Melhor avaliação</option>
          <option value="Price">Menor preço</option>
          <option value="Savings">Maior desconto</option>
          <option value="Metacritic">Nota Metacritic</option>
          <option value="Reviews">Avaliações dos usuários</option>
          <option value="Release">Lançamento mais recente</option>
          <option value="Title">Ordem alfabética</option>
        </select>
      </div>

      <label className="switch">
        <input type="checkbox" role="switch" name="AAA" checked={filters.AAA === '1'} onChange={handleChange} />
        <span className="switch__track" aria-hidden="true" />
        Apenas jogos AAA
      </label>

      <button
        type="button"
        className="btn btn--secondary btn--sm toolbar__reset"
        onClick={onReset}
        disabled={!hasActiveFilters}
      >
        Limpar Filtros
      </button>
    </div>
  )
}
