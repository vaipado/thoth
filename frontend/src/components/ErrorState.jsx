import { LiquidButton } from './LiquidButton'
import { AlertArt } from './Icons'

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="state state--error" role="alert">
      <AlertArt />
      <h2>Não deu para carregar</h2>
      <p>{message}</p>
      {onRetry && (
        <LiquidButton className="btn btn--primary btn--sm" onClick={onRetry}>
          Tentar novamente
        </LiquidButton>
      )}
    </div>
  )
}