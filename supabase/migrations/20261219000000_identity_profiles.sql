-- Identity (Fase 02A): tabela de perfis, RLS e criação automática do perfil no cadastro.
-- Spec: docs/specs/identity-auth.md

-- 1) Tabela -----------------------------------------------------------------

create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text not null,
  display_name text not null,
  avatar_path  text,
  bio          text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),

  -- O username é guardado já normalizado (minúsculas). O formato abaixo garante isso.
  constraint profiles_username_format check (username ~ '^[a-z0-9_]{3,20}$'),
  constraint profiles_display_name_length check (char_length(display_name) between 1 and 40),
  constraint profiles_bio_length check (bio is null or char_length(bio) <= 300)
);

create unique index profiles_username_key on public.profiles (username);

-- 2) updated_at automático ---------------------------------------------------

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- 3) Permissões (mínimas) ----------------------------------------------------

revoke all on public.profiles from anon, authenticated;

grant select on public.profiles to authenticated;
-- Só estas colunas podem ser alteradas pelo cliente. username e id ficam de fora de propósito.
grant update (display_name, avatar_path, bio) on public.profiles to authenticated;

grant select, insert, update, delete on public.profiles to service_role;

-- 4) RLS ---------------------------------------------------------------------

alter table public.profiles enable row level security;

create policy "profiles: ler o próprio perfil"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "profiles: atualizar o próprio perfil"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- 5) Perfil criado junto com a conta ------------------------------------------
-- O cliente envia username e display_name em options.data do signUp.
-- Se o username for inválido ou já existir, a constraint falha e o cadastro todo é desfeito.

create function public.handle_new_user()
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

  return new;
end;
$$;

-- Funções em "public" ficam expostas pela API; esta só deve rodar via trigger.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
