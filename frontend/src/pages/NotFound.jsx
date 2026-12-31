import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { LiquidButton } from '../components/LiquidButton'
import { TagArt } from '../components/Icons'

export default function NotFound() {
  useDocumentTitle('Página não encontrada')
  return (
    <div className="state">
      <TagArt />
      <p className="not-found-code">404</p>
      <h1>Essa página não existe</h1>
      <p>O endereço pode ter mudado ou ter sido digitado errado.</p>
      <LiquidButton as={Link} to="/" className="btn btn--primary btn--sm">
        Voltar para as ofertas
      </LiquidButton>
    </div>
  )
}