export interface ConversationSummary {
  conversation_id: string
  other_user_id: string
  username: string
  display_name: string
  avatar_path: string | null
  last_message_content: string | null
  last_message_at: string | null
  unread_count: number
}

export interface CommunicationMessage {
  id: string
  conversation_id: string
  sender_id: string
  content: string
  created_at: string
  username: string
  display_name: string
  avatar_path: string | null
}

export type RealtimeConnectionStatus = 'connecting' | 'connected' | 'disconnected'
