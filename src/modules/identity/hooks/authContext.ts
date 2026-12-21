import { createContext, useContext } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import type { Profile } from '../types/profile.types'

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

export interface AuthContextValue {
  status: AuthStatus
  session: Session | null
  user: User | null
  /** null enquanto carrega ou se o perfil não foi encontrado. */
  profile: Profile | null
  profileLoading: boolean
  /** Atualiza o perfil em memória depois de salvar (assim o menu e a Home mudam na hora). */
  applyProfile: (profile: Profile) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth precisa estar dentro de <AuthProvider>')
  return ctx
}
