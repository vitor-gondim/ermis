import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

/** false quando o .env.local não existe ou está incompleto. O app mostra uma tela explicando. */
export const isSupabaseConfigured = Boolean(url && publishableKey)

// createClient lança erro se a URL for vazia. Como main.tsx não renderiza o app quando
// isSupabaseConfigured é false, os valores reserva abaixo nunca chegam a ser usados numa chamada real.
export const supabase = createClient(
  url ?? 'https://not-configured.invalid',
  publishableKey ?? 'not-configured',
)
