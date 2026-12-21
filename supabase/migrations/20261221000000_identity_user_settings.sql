-- Identity (Fase 02B): preferências do usuário (status e visibilidade da presença).
-- Spec: docs/specs/identity-profile.md
-- Requer a migration 20261219000000_identity_profiles.sql aplicada antes.

-- 1) Tipos controlados --------------------------------------------------------

create type public.presence_status as enum ('online', 'away', 'busy', 'invisible');
create type public.presence_visibility as enum ('everyone', 'friends', 'nobody');

-- 2) Tabela -------------------------------------------------------------------

create table public.user_settings (
  user_id             uuid primary key references auth.users (id) on delete cascade,
  presence_status     public.presence_status not null default 'online',
  presence_visibility public.presence_visibility not null default 'friends',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create trigger user_settings_set_updated_at
  before update on public.user_settings
  for each row execute function public.set_updated_at();

-- 3) Permissões (mínimas) -----------------------------------------------------

revoke all on public.user_settings from anon, authenticated;
grant select on public.user_settings to authenticated;
-- Só as duas preferências podem ser alteradas pelo cliente. user_id fica de fora de propósito.
grant update (presence_status, presence_visibility) on public.user_settings to authenticated;
grant select, insert, update, delete on public.user_settings to service_role;

-- 4) RLS ----------------------------------------------------------------------

alter table public.user_settings enable row level security;

create policy "user_settings: ler as próprias"
  on public.user_settings for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "user_settings: atualizar as próprias"
  on public.user_settings for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 5) Contas novas passam a receber a linha de configurações junto com o perfil ----
-- "create or replace" mantém as permissões já revogadas na migration anterior.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_username text := lower(trim(coalesce(new.raw_user_meta_data ->> 'username', '')));
  v_display  text := trim(coalesce(new.raw_user_meta_data ->> 'display_name', ''));
begin
  if v_display = '' then
    v_display := v_username;
  end if;

  insert into public.profiles (id, username, display_name)
  values (new.id, v_username, v_display);

  insert into public.user_settings (user_id) values (new.id);

  return new;
end;
$$;

-- 6) Preenchimento para contas que já existiam antes desta migration ------------

insert into public.user_settings (user_id)
select id from public.profiles
on conflict (user_id) do nothing;
