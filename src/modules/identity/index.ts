// Interface pública do módulo Identity. Outros módulos importam só daqui.
export { AuthProvider } from './hooks/AuthProvider'
export { useAuth } from './hooks/authContext'
export { useAvatarUrl } from './hooks/useAvatarUrl'
export { signOut } from './services/authService'
export type { Profile } from './types/profile.types'
