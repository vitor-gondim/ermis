import { supabase } from '../../../services/supabase/client'
import type { Profile } from '../types/profile.types'
import { AVATAR_TYPES } from '../validation'

const COLUMNS = 'id, username, display_name, avatar_path, bio'
const AVATAR_BUCKET = 'avatars'

/** Busca o perfil do usuário logado. A RLS do banco já garante que só o próprio perfil é devolvido. */
export async function getMyProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select(COLUMNS)
    .eq('id', userId)
    .maybeSingle()
  if (error) throw error
  return (data as Profile | null) ?? null
}

/** Atualiza só campos que o banco permite alterar (display_name, avatar_path, bio). */
export async function updateMyProfile(
  userId: string,
  patch: Partial<Pick<Profile, 'display_name' | 'avatar_path'>>,
): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .update(patch)
    .eq('id', userId)
    .select(COLUMNS)
    .maybeSingle()
  if (error) throw error
  if (!data) throw new Error('Não foi possível salvar.')
  return data as Profile
}

/**
 * Envia a foto para a pasta do próprio usuário, grava o caminho no perfil e apaga a foto anterior.
 * Se gravar no perfil falhar, remove a foto recém-enviada para não deixar lixo no Storage.
 */
export async function uploadAvatar(
  userId: string,
  file: File,
  previousPath: string | null,
): Promise<Profile> {
  const ext = AVATAR_TYPES[file.type]
  const path = `${userId}/${crypto.randomUUID()}.${ext}`

  const { error: uploadError } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false })
  if (uploadError) throw uploadError

  let profile: Profile
  try {
    profile = await updateMyProfile(userId, { avatar_path: path })
  } catch (err) {
    await supabase.storage.from(AVATAR_BUCKET).remove([path])
    throw err
  }
  if (previousPath) await supabase.storage.from(AVATAR_BUCKET).remove([previousPath])
  return profile
}

/** Remove a foto: limpa o perfil primeiro e só depois apaga o arquivo. */
export async function removeAvatar(userId: string, currentPath: string): Promise<Profile> {
  const profile = await updateMyProfile(userId, { avatar_path: null })
  await supabase.storage.from(AVATAR_BUCKET).remove([currentPath])
  return profile
}

/** O bucket é privado: para mostrar a imagem pedimos um link temporário (1 hora). */
export async function getAvatarUrl(path: string): Promise<string | null> {
  const { data, error } = await supabase.storage.from(AVATAR_BUCKET).createSignedUrl(path, 3600)
  if (error || !data) return null
  return data.signedUrl
}
