import { supabase } from '../../../services/supabase/client'
import type { SocialBlock, SocialFriend, SocialRequest, SocialUser } from '../types'

async function rpc<T>(name: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(name, args)
  if (error) throw error
  return data as T
}

export function searchUsers(query: string) {
  return rpc<Omit<SocialUser, 'presence'>[]>('search_social_users', { p_query: query, p_limit: 20 })
}

export async function getFriends() {
  const rows = await rpc<Omit<SocialFriend, 'presence'>[]>('get_social_friends')
  return rows.map((row) => ({ ...row, presence: 'offline' as const }))
}

export function getRequests() {
  return rpc<SocialRequest[]>('get_social_requests')
}

export function getBlocks() {
  return rpc<SocialBlock[]>('get_social_blocks')
}

export function sendFriendRequest(userId: string) {
  return rpc<string>('send_friend_request', { p_addressee_id: userId })
}

export function respondFriendRequest(friendshipId: string, accept: boolean) {
  return rpc<null>('respond_friend_request', { p_friendship_id: friendshipId, p_accept: accept })
}

export function cancelFriendRequest(friendshipId: string) {
  return rpc<null>('cancel_friend_request', { p_friendship_id: friendshipId })
}

export function removeFriend(friendshipId: string) {
  return rpc<null>('remove_friend', { p_friendship_id: friendshipId })
}

export function blockUser(userId: string) {
  return rpc<null>('block_user', { p_blocked_id: userId })
}

export function unblockUser(userId: string) {
  return rpc<null>('unblock_user', { p_blocked_id: userId })
}

export function socialErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : ''
  if (message.includes('already_friends')) return 'Vocês já são amigos.'
  if (message.includes('request_already_sent')) return 'Você já enviou uma solicitação para essa pessoa.'
  if (message.includes('incoming_request_exists')) return 'Essa pessoa já enviou uma solicitação. Veja a aba Solicitações.'
  if (message.includes('request_cooldown')) return 'Aguarde um pouco antes de enviar outra solicitação para essa pessoa.'
  if (message.includes('social_rate_limited')) return 'Você atingiu o limite de solicitações. Tente novamente mais tarde.'
  if (message.includes('user_unavailable')) return 'Não foi possível realizar essa ação para esse usuário.'
  if (message.includes('request_not_available')) return 'Essa solicitação não está mais disponível.'
  if (message.includes('friendship_not_found')) return 'Essa amizade não está mais disponível.'
  if (message.includes('authentication_required')) return 'Sua sessão expirou. Entre novamente.'
  return 'Não foi possível concluir. Confira sua conexão e tente novamente.'
}
