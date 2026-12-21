-- APENAS PARA TESTE LOCAL em um Postgres comum. NÃO rode isto no Supabase.
-- Imita o mínimo do schema "storage" para exercitar as policies de avatar.
-- Rode DEPOIS de local_stub.sql e ANTES da migration de avatars.

create schema storage;

create table storage.buckets (
  id text primary key,
  name text not null,
  public boolean not null default false,
  file_size_limit bigint,
  allowed_mime_types text[]
);

create table storage.objects (
  id uuid primary key default gen_random_uuid(),
  bucket_id text references storage.buckets (id),
  name text not null,
  owner uuid
);

alter table storage.objects enable row level security;

-- Igual ao Supabase: devolve as pastas do caminho (tudo menos o nome do arquivo).
create function storage.foldername(name text)
returns text[]
language plpgsql
as $$
declare
  parts text[];
begin
  parts := string_to_array(name, '/');
  return parts[1:array_length(parts, 1) - 1];
end;
$$;

-- O Supabase concede acesso amplo e deixa a RLS restringir. Fazemos o mesmo.
grant usage on schema storage to anon, authenticated, service_role;
grant select, insert, update, delete on storage.objects to anon, authenticated, service_role;
grant select on storage.buckets to anon, authenticated, service_role;
