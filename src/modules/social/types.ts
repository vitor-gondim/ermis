import type { PresenceStatus } from '../../components/ui/Avatar'

export interface SocialUser {
  user_id: string
  username: string
  display_name: string
  avatar_path: string | null
  presence_visible: boolean
  presence: PresenceStatus
  relationship: 'friends' | 'incoming_pending' | 'outgoing_pending' | 'none'
  friendship_id: string | null
}

export interface SocialFriend {
  friendship_id: string
  user_id: string
  username: string
  display_name: string
  avatar_path: string | null
  presence_visible: boolean
  presence: PresenceStatus
}

export interface SocialRequest {
  friendship_id: string
  user_id: string
  username: string
  display_name: string
  direction: 'incoming' | 'outgoing'
  created_at: string
}

export interface SocialBlock {
  user_id: string
  username: string
  display_name: string
  created_at: string
}

export type { PresenceStatus }
