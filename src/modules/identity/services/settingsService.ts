import { supabase } from '../../../services/supabase/client'
import type { UserSettings } from '../types/settings.types'

const COLUMNS = 'presence_status, presence_visibility'

/** Busca as preferências do usuário logado (a RLS só devolve a linha dele). */
export async function getMySettings(userId: string): Promise<UserSettings> {
  const { data, error } = await supabase
    .from('user_settings')
    .select(COLUMNS)
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw error
  if (!data) throw new Error('Configurações não encontradas.')
  return data as UserSettings
}

/** Salva só as preferências enviadas. O banco só deixa alterar estas duas colunas. */
export async function updateMySettings(
  userId: string,
  patch: Partial<UserSettings>,
): Promise<UserSettings> {
  const { data, error } = await supabase
    .from('user_settings')
    .update(patch)
    .eq('user_id', userId)
    .select(COLUMNS)
    .maybeSingle()
  if (error) throw error
  if (!data) throw new Error('Não foi possível salvar.')
  return data as UserSettings
}
