-- APENAS PARA TESTE LOCAL em um Postgres comum. NÃO rode isto no Supabase.
-- No Supabase esses papéis, o schema "auth" e a função auth.uid() já existem.
-- Este arquivo imita o mínimo necessário para exercitar a migration de identity.

create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;

create schema auth;

create table auth.users (
  id uuid primary key default gen_random_uuid(),
  email text,
  raw_user_meta_data jsonb
);

create function auth.uid()
returns uuid
language sql stable
as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;

grant usage on schema public to anon, authenticated, service_role;
grant usage on schema auth to anon, authenticated, service_role;
