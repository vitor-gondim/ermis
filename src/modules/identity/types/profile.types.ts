/** Linha da tabela public.profiles (ver supabase/migrations). Mantida à mão até gerarmos os tipos. */
export interface Profile {
  id: string
  username: string
  display_name: string
  avatar_path: string | null
  bio: string | null
}
