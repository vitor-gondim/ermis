import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../../../services/supabase/client'
import { getMyProfile } from '../services/profileService'
import type { Profile } from '../types/profile.types'
import { AuthContext, type AuthContextValue, type AuthStatus } from './authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')
  // Guardamos de qual usuário é o perfil carregado. Assim derivamos "profile" e "profileLoading"
  // durante a renderização, sem precisar chamar setState de forma síncrona dentro de um efeito.
  const [loaded, setLoaded] = useState<{ userId: string; profile: Profile | null } | null>(null)

  // Sessão: lê a atual e escuta mudanças (login, logout, renovação do token).
  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      setStatus(data.session ? 'authenticated' : 'unauthenticated')
    })

    // Importante: o callback é síncrono. Chamar o Supabase aqui dentro pode travar (aviso da documentação).
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setStatus(nextSession ? 'authenticated' : 'unauthenticated')
    })

    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  // Perfil: busca quando o usuário muda. Fica separado do efeito acima de propósito.
  const userId = session?.user.id ?? null
  useEffect(() => {
    if (!userId) return
    let active = true
    getMyProfile(userId)
      .then((p) => active && setLoaded({ userId, profile: p }))
      .catch(() => active && setLoaded({ userId, profile: null }))
    return () => {
      active = false
    }
  }, [userId])

  const profile = loaded && loaded.userId === userId ? loaded.profile : null
  const profileLoading = userId !== null && loaded?.userId !== userId

  const applyProfile = useCallback(
    (next: Profile) => setLoaded({ userId: next.id, profile: next }),
    [],
  )

  const value = useMemo<AuthContextValue>(
    () => ({ status, session, user: session?.user ?? null, profile, profileLoading, applyProfile }),
    [status, session, profile, profileLoading, applyProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
