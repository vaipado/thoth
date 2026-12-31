export default function GameCardSkeleton() {
  return (
    <div className="deal-card deal-card--skeleton" aria-hidden="true">
      <div className="skeleton skeleton--media" />
      <div className="deal-card__body">
        <div className="deal-card__row">
          <div className="skeleton skeleton--title" />
          <div className="skeleton skeleton--price" />
        </div>
        <div className="skeleton skeleton--sub" />
        <div className="deal-card__footer">
          <div className="skeleton skeleton--store" />
        </div>
      </div>
    </div>
  )
}