export default function GameCardSkeleton() {
  return (
    <div className="ticket-wrap" aria-hidden="true">
      <div className="ticket">
        <div className="skeleton skeleton--media" />
        <div className="ticket__body">
          <div className="skeleton skeleton--title" />
          <div className="skeleton skeleton--line" />
        </div>
        <div className="skeleton skeleton--stub" />
      </div>
    </div>
  )
}
