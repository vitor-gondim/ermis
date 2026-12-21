/** Valores das enums do banco (ver migration identity_user_settings). */
export type PresenceStatus = 'online' | 'away' | 'busy' | 'invisible'
export type PresenceVisibility = 'everyone' | 'friends' | 'nobody'

export interface UserSettings {
  presence_status: PresenceStatus
  presence_visibility: PresenceVisibility
}
