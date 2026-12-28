import { TagArt } from './Icons'

export default function EmptyState({ title, children, action }) {
  return (
    <div className="state" role="status">
      <TagArt />
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {action}
    </div>
  )
}
