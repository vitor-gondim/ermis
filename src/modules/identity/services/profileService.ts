import { supabase } from '../../../services/supabase/client'
import type { Profile } from '../types/profile.types'

/** Busca o perfil do usuário logado. A RLS do banco já garante que só o próprio perfil é devolvido. */
export async function getMyProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, display_name, avatar_path, bio')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw error
  return (data as Profile | null) ?? null
}
