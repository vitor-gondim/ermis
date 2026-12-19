import { MessageCircle } from 'lucide-react'
import { EmptyState } from '../../components/shared/EmptyState'

export default function MessagesPage() {
  return (
    <EmptyState
      icon={<MessageCircle />}
      title="Nenhuma conversa selecionada"
      description="As conversas individuais e em grupo chegam na Fase 04. Por enquanto, esta é só a estrutura da tela."
    />
  )
}
