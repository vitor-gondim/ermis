import { supabase } from '../../../services/supabase/client'
import type { CommunicationMessage, ConversationSummary } from '../types'

async function rpc<T>(name: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(name, args)
  if (error) throw error
  return data as T
}

export function getMyConversations() {
  return rpc<ConversationSummary[]>('get_my_conversations')
}

export function getDirectMessages(
  conversationId: string,
  before?: Pick<CommunicationMessage, 'id' | 'created_at'>,
) {
  return rpc<CommunicationMessage[]>('get_direct_messages', {
    p_conversation_id: conversationId,
    p_before_created_at: before?.created_at ?? null,
    p_before_id: before?.id ?? null,
    p_limit: 50,
  })
}

export function startDirectConversation(otherUserId: string) {
  return rpc<string>('start_direct_conversation', { p_other_user_id: otherUserId })
}

export function sendDirectMessage(conversationId: string, content: string) {
  return rpc<string>('send_direct_message', {
    p_conversation_id: conversationId,
    p_content: content,
  })
}

export function markDirectConversationRead(conversationId: string) {
  return rpc<null>('mark_direct_conversation_read', {
    p_conversation_id: conversationId,
  })
}

export function communicationErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : ''
  if (message.includes('authentication_required')) return 'Sua sessão expirou. Entre novamente.'
  if (message.includes('direct_conversation_not_available')) return 'Só é possível conversar com amigos, sem bloqueios ativos.'
  if (message.includes('conversation_not_available')) return 'Essa conversa não está mais disponível.'
  if (message.includes('invalid_message_content')) return 'A mensagem precisa ter entre 1 e 4.000 caracteres.'
  return 'Não foi possível carregar ou enviar a mensagem. Confira sua conexão e tente novamente.'
}
