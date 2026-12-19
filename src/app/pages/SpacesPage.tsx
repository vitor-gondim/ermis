import { LayoutGrid } from 'lucide-react'
import { EmptyState } from '../../components/shared/EmptyState'

export default function SpacesPage() {
  return (
    <EmptyState
      icon={<LayoutGrid />}
      title="Nenhum Space selecionado"
      description="Comunidades, canais e cargos chegam na Fase 05. Por enquanto, esta é só a estrutura da tela."
    />
  )
}
