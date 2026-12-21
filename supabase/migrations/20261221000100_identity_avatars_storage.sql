-- Identity (Fase 02B): bucket privado de avatares e regras de acesso.
-- Spec: docs/specs/identity-profile.md
-- Requer as migrations anteriores. Rode no SQL Editor do Supabase (papel postgres).

-- 1) Bucket privado, 2 MB, só imagens. Os limites valem no SERVIDOR, não só na interface.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = false,
      file_size_limit = 2097152,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- 2) Cada usuário só acessa a própria pasta: "<id do usuário>/arquivo".
create policy "avatars: ler a própria pasta"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatars: enviar para a própria pasta"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatars: substituir na própria pasta"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatars: apagar da própria pasta"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- 3) O caminho guardado no perfil precisa apontar para a pasta do próprio dono.
--    Impede apontar o avatar para o arquivo de outra pessoa.
alter table public.profiles
  add constraint profiles_avatar_path_own_folder
  check (avatar_path is null or avatar_path like id::text || '/%');
