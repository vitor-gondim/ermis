import { SearchX } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '../../components/shared/EmptyState'

export default function NotFoundPage() {
  return (
    <div className="flex h-full flex-col">
      <EmptyState
        icon={<SearchX />}
        title="Página não encontrada"
        description="O endereço que você tentou abrir não existe no Ermis."
      />
      <p className="pb-8 text-center text-sm">
        <Link to="/" className="text-fg underline underline-offset-4">
          Voltar para a Home
        </Link>
      </p>
    </div>
  )
}
