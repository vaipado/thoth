import { ChevronLeftIcon, ChevronRightIcon } from './Icons'

export default function Pagination({ page, totalPages, hasNext, onChange }) {
  const canNext = totalPages ? page + 1 < totalPages : hasNext

  return (
    <nav className="pagination" aria-label="Paginação">
      <div className="pagination__row">
        <button type="button" className="btn btn--secondary" disabled={page === 0} onClick={() => onChange(page - 1)}>
          <ChevronLeftIcon />
          Anterior
        </button>
        <span className="pagination__label" aria-live="polite">
          Página {page + 1}
          {totalPages ? ` de ${totalPages}` : ''}
        </span>
        <button type="button" className="btn btn--secondary" disabled={!canNext} onClick={() => onChange(page + 1)}>
          Próxima
          <ChevronRightIcon />
        </button>
      </div>
      {totalPages > 1 && (
        <div className="pagination__bar" aria-hidden="true">
          <span style={{ width: `${((page + 1) / totalPages) * 100}%` }} />
        </div>
      )}
    </nav>
  )
}
