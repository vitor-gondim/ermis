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


-- Supabase Realtime mínimo para testar policies e broadcasts privados da Fase 03.
create schema realtime;
create table realtime.messages (
  id bigint generated always as identity primary key,
  topic text not null,
  extension text not null,
  payload jsonb not null default '{}'::jsonb,
  event text,
  private boolean not null default true
);
alter table realtime.messages enable row level security;

create function realtime.topic()
returns text
language sql stable
as $$ select current_setting('realtime.topic', true) $$;

create function realtime.send(payload jsonb, event text, topic text, private boolean default true)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into realtime.messages (topic, extension, payload, event, private)
  values ($3, 'broadcast', $1, $2, $4);
end;
$$;

grant usage on schema realtime to anon, authenticated, service_role;
grant select, insert on realtime.messages to anon, authenticated, service_role;
