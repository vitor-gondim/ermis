/*
 * Supabase FALSO, só para testes. Nenhum teste fala com a internet.
 * Uso, no topo do arquivo de teste:
 *
 *   vi.mock('<caminho>/services/supabase/client', async () =>
 *     (await import('<caminho>/test/fakeSupabase')).fakeClientModule)
 */
import type { Session } from '@supabase/supabase-js'
import { vi } from 'vitest'

type Listener = (event: string, session: Session | null) => void

const listeners = new Set<Listener>()

export const state: { session: Session | null; profile: Record<string, unknown> | null } = {
  session: null,
  profile: null,
}

export const defaultProfile = {
  id: 'user-1',
  username: 'alice',
  display_name: 'Alice',
  avatar_path: null,
  bio: null,
}

export function fakeSession(email = 'alice@test.dev'): Session {
  return {
    access_token: 'token',
    refresh_token: 'refresh',
    expires_in: 3600,
    token_type: 'bearer',
    user: {
      id: 'user-1',
      email,
      aud: 'authenticated',
      app_metadata: {},
      user_metadata: {},
      created_at: '2026-01-01T00:00:00Z',
    },
  } as Session
}

/** Simula login/logout: atualiza a sessão e avisa quem está escutando (como o Supabase real). */
export function setSession(session: Session | null) {
  state.session = session
  listeners.forEach((listener) => listener(session ? 'SIGNED_IN' : 'SIGNED_OUT', session))
}

const auth = {
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  signOut: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
}

const query = {
  select: () => query,
  eq: () => query,
  maybeSingle: async () => ({ data: state.profile, error: null }),
}

export const supabase = { auth, from: vi.fn(() => query) }

/** Volta tudo ao padrão. Chame em beforeEach. */
export function resetFake({ session = null }: { session?: Session | null } = {}) {
  listeners.clear()
  state.session = session
  state.profile = session ? { ...defaultProfile } : null

  auth.getSession.mockReset().mockImplementation(async () => ({
    data: { session: state.session },
    error: null,
  }))
  auth.onAuthStateChange.mockReset().mockImplementation((callback: Listener) => {
    listeners.add(callback)
    return { data: { subscription: { unsubscribe: () => listeners.delete(callback) } } }
  })
  auth.signOut.mockReset().mockImplementation(async () => {
    setSession(null)
    return { error: null }
  })
  auth.signInWithPassword.mockReset().mockResolvedValue({ data: {}, error: null })
  auth.signUp.mockReset().mockResolvedValue({ data: { session: null }, error: null })
  auth.resetPasswordForEmail.mockReset().mockResolvedValue({ data: {}, error: null })
  auth.updateUser.mockReset().mockResolvedValue({ data: {}, error: null })
}

export const fakeClientModule = { supabase, isSupabaseConfigured: true }
