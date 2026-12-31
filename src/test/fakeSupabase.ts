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

/** Última gravação feita pelo app, para os testes conferirem o que foi enviado. */
export const writes: { table: string; patch: Record<string, unknown> }[] = []

export const defaultSettings = { presence_status: 'online', presence_visibility: 'friends' }
const tables: Record<string, Record<string, unknown> | null> = {}
export const failNext = { write: false, upload: false }

function builder(table: string) {
  let patch: Record<string, unknown> | null = null
  const q = {
    select: () => q,
    eq: () => q,
    update: (p: Record<string, unknown>) => {
      patch = p
      return q
    },
    maybeSingle: async () => {
      if (patch) {
        if (failNext.write) {
          failNext.write = false
          return { data: null, error: { message: 'falhou' } }
        }
        writes.push({ table, patch })
        tables[table] = { ...(tables[table] ?? {}), ...patch }
      }
      return { data: tables[table] ?? null, error: null }
    },
  }
  return q
}

export const storage = {
  upload: vi.fn(),
  remove: vi.fn(),
  createSignedUrl: vi.fn(),
}

const rpc = vi.fn(async (name: string, _args?: Record<string, unknown>) => {
  const empty: Record<string, unknown> = {
    search_social_users: [],
    get_social_friends: [],
    get_social_requests: [],
    get_social_blocks: [],
    get_my_conversations: [],
    get_direct_messages: [],
  }
  return { data: empty[name] ?? null, error: null }
})

function fakeChannel() {
  const channel = {
    on: vi.fn(() => channel),
    subscribe: vi.fn((callback?: (status: string) => void) => {
      callback?.('SUBSCRIBED')
      return channel
    }),
    presenceState: vi.fn(() => ({})),
    track: vi.fn().mockResolvedValue('ok'),
    untrack: vi.fn().mockResolvedValue('ok'),
  }
  return channel
}

export const supabase = {
  auth,
  from: vi.fn((table: string) => builder(table)),
  rpc,
  channel: vi.fn(() => fakeChannel()),
  removeChannel: vi.fn().mockResolvedValue('ok'),
  storage: { from: vi.fn(() => storage) },
}

/** Volta tudo ao padrão. Chame em beforeEach. */
export function resetFake({ session = null }: { session?: Session | null } = {}) {
  listeners.clear()
  state.session = session
  state.profile = session ? { ...defaultProfile } : null
  writes.length = 0
  failNext.write = false
  failNext.upload = false
  rpc.mockReset().mockImplementation(async (name: string, _args?: Record<string, unknown>) => {
    const empty: Record<string, unknown> = {
      search_social_users: [],
      get_social_friends: [],
      get_social_requests: [],
      get_social_blocks: [],
    get_my_conversations: [],
    get_direct_messages: [],
    }
    return { data: empty[name] ?? null, error: null }
  })
  supabase.channel.mockClear()
  supabase.removeChannel.mockClear()
  tables.profiles = state.profile
  tables.user_settings = session ? { ...defaultSettings } : null
  storage.upload
    .mockReset()
    .mockImplementation(async () =>
      failNext.upload ? { data: null, error: { message: 'falhou' } } : { data: {}, error: null },
    )
  storage.remove.mockReset().mockResolvedValue({ data: [], error: null })
  storage.createSignedUrl
    .mockReset()
    .mockResolvedValue({ data: { signedUrl: 'https://exemplo.test/foto.jpg' }, error: null })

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
