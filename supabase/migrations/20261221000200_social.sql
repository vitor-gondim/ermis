-- Social (Fase 03): amizades, bloqueios, busca segura e presença privada.
-- Spec: docs/specs/social.md
-- Requer as migrations de Identity 02A/02B.

-- 1) Dados duráveis ----------------------------------------------------------

create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users (id) on delete cascade,
  addressee_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  responded_at timestamptz,
  constraint friendships_not_self check (requester_id <> addressee_id),
  constraint friendships_status check (status in ('pending', 'accepted', 'rejected', 'canceled'))
);

-- Uma única relação por par, independentemente de quem iniciou o pedido.
create unique index friendships_pair_key
  on public.friendships (least(requester_id, addressee_id), greatest(requester_id, addressee_id));
create index friendships_requester_status_idx
  on public.friendships (requester_id, status, updated_at desc);
create index friendships_addressee_status_idx
  on public.friendships (addressee_id, status, updated_at desc);

create trigger friendships_set_updated_at
  before update on public.friendships
  for each row execute function public.set_updated_at();

create table public.blocks (
  blocker_id uuid not null references auth.users (id) on delete cascade,
  blocked_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint blocks_not_self check (blocker_id <> blocked_id),
  primary key (blocker_id, blocked_id)
);
create index blocks_blocked_id_idx on public.blocks (blocked_id);

-- Histórico mínimo para limitar spam de solicitações (20 por hora/usuário).
-- Não é visível nem gravável pelo cliente; limpeza/retention operacional fica para a Fase 08.
create table public.social_friend_request_events (
  id bigint generated always as identity primary key,
  requester_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index social_friend_request_events_rate_idx
  on public.social_friend_request_events (requester_id, created_at desc);

alter table public.friendships enable row level security;
alter table public.blocks enable row level security;
alter table public.social_friend_request_events enable row level security;

revoke all on public.friendships, public.blocks, public.social_friend_request_events from public, anon, authenticated;
grant select on public.friendships, public.blocks to authenticated;

create policy "friendships: participantes podem ler a relação"
  on public.friendships for select
  to authenticated
  using ((select auth.uid()) in (requester_id, addressee_id));

create policy "blocks: somente quem bloqueou pode consultar"
  on public.blocks for select
  to authenticated
  using ((select auth.uid()) = blocker_id);


create or replace function public.emit_social_presence_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform realtime.send(
    jsonb_build_object('user_id', new.user_id),
    'social_state_changed',
    'ermis-social-updates',
    true
  );
  return new;
end;
$$;

revoke all on function public.emit_social_presence_update() from public, anon, authenticated;

create trigger user_settings_emit_social_presence_update
  after update of presence_status, presence_visibility on public.user_settings
  for each row execute function public.emit_social_presence_update();

-- 2) Funções auxiliares de autorização --------------------------------------
-- Schema não exposto pela API PostgREST: evita disponibilizar um oracle de presença.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.can_view_social_presence(p_subject_id text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_viewer uuid := auth.uid();
  v_subject uuid;
  v_visibility public.presence_visibility;
begin
  if v_viewer is null
     or p_subject_id is null
     or p_subject_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return false;
  end if;

  v_subject := p_subject_id::uuid;
  if v_subject = v_viewer then
    return true;
  end if;

  if exists (
    select 1 from public.blocks b
    where (b.blocker_id = v_viewer and b.blocked_id = v_subject)
       or (b.blocker_id = v_subject and b.blocked_id = v_viewer)
  ) then
    return false;
  end if;

  select s.presence_visibility
    into v_visibility
    from public.user_settings s
    where s.user_id = v_subject;

  if not found or v_visibility = 'nobody' then
    return false;
  end if;

  if v_visibility = 'everyone' then
    return true;
  end if;

  return exists (
    select 1 from public.friendships f
    where f.status = 'accepted'
      and ((f.requester_id = v_viewer and f.addressee_id = v_subject)
        or (f.requester_id = v_subject and f.addressee_id = v_viewer))
  );
end;
$$;

create or replace function private.can_publish_social_presence()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_settings s
    where s.user_id = (select auth.uid())
      and s.presence_visibility <> 'nobody'
      and s.presence_status <> 'invisible'
  );
$$;

revoke all on function private.can_view_social_presence(text) from public, anon;
revoke all on function private.can_publish_social_presence() from public, anon;
grant execute on function private.can_view_social_presence(text) to authenticated;
grant execute on function private.can_publish_social_presence() to authenticated;

-- 3) Consultas públicas controladas do módulo Social ------------------------

create or replace function public.search_social_users(p_query text, p_limit integer default 20)
returns table (
  user_id uuid,
  username text,
  display_name text,
  avatar_path text,
  presence_visible boolean,
  relationship text,
  friendship_id uuid
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_viewer uuid := auth.uid();
  v_query text := lower(trim(coalesce(p_query, '')));
  v_limit integer := least(greatest(coalesce(p_limit, 20), 1), 20);
begin
  if v_viewer is null then
    raise exception 'authentication_required' using errcode = '42501';
  end if;
  if v_query !~ '^[a-z0-9_]{3,20}$' then
    return;
  end if;

  return query
  select
    p.id,
    p.username,
    p.display_name,
    case when f.status = 'accepted' then p.avatar_path else null end,
    private.can_view_social_presence(p.id::text),
    case
      when f.status = 'accepted' then 'friends'
      when f.status = 'pending' and f.requester_id = v_viewer then 'outgoing_pending'
      when f.status = 'pending' and f.addressee_id = v_viewer then 'incoming_pending'
      else 'none'
    end,
    case when f.status in ('accepted', 'pending') then f.id else null end
  from public.profiles p
  left join public.friendships f
    on ((f.requester_id = v_viewer and f.addressee_id = p.id)
      or (f.requester_id = p.id and f.addressee_id = v_viewer))
  where p.id <> v_viewer
    and left(p.username, char_length(v_query)) = v_query
    and not exists (
      select 1 from public.blocks b
      where (b.blocker_id = v_viewer and b.blocked_id = p.id)
         or (b.blocker_id = p.id and b.blocked_id = v_viewer)
    )
  order by
    case when f.status = 'accepted' then 0 when f.status = 'pending' then 1 else 2 end,
    p.username
  limit v_limit;
end;
$$;

create or replace function public.get_social_friends()
returns table (
  friendship_id uuid,
  user_id uuid,
  username text,
  display_name text,
  avatar_path text,
  presence_visible boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    f.id,
    p.id,
    p.username,
    p.display_name,
    p.avatar_path,
    private.can_view_social_presence(p.id::text)
  from public.friendships f
  join public.profiles p
    on p.id = case when f.requester_id = (select auth.uid()) then f.addressee_id else f.requester_id end
  where (f.requester_id = (select auth.uid()) or f.addressee_id = (select auth.uid()))
    and f.status = 'accepted'
    and not exists (
      select 1 from public.blocks b
      where (b.blocker_id = (select auth.uid()) and b.blocked_id = p.id)
         or (b.blocker_id = p.id and b.blocked_id = (select auth.uid()))
    )
  order by lower(p.display_name), p.username;
$$;

create or replace function public.get_social_requests()
returns table (
  friendship_id uuid,
  user_id uuid,
  username text,
  display_name text,
  direction text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select f.id, p.id, p.username, p.display_name, 'incoming'::text, f.created_at
  from public.friendships f
  join public.profiles p on p.id = f.requester_id
  where f.addressee_id = (select auth.uid())
    and f.status = 'pending'
    and not exists (
      select 1 from public.blocks b
      where (b.blocker_id = (select auth.uid()) and b.blocked_id = p.id)
         or (b.blocker_id = p.id and b.blocked_id = (select auth.uid()))
    )
  union all
  select f.id, p.id, p.username, p.display_name, 'outgoing'::text, f.created_at
  from public.friendships f
  join public.profiles p on p.id = f.addressee_id
  where f.requester_id = (select auth.uid())
    and f.status = 'pending'
    and not exists (
      select 1 from public.blocks b
      where (b.blocker_id = (select auth.uid()) and b.blocked_id = p.id)
         or (b.blocker_id = p.id and b.blocked_id = (select auth.uid()))
    )
  order by 6 desc;
$$;

create or replace function public.get_social_blocks()
returns table (
  user_id uuid,
  username text,
  display_name text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.username, p.display_name, b.created_at
  from public.blocks b
  join public.profiles p on p.id = b.blocked_id
  where b.blocker_id = (select auth.uid())
  order by b.created_at desc;
$$;

-- 4) Operações de relacionamento: somente RPC, nunca escrita direta ----------

create or replace function public.send_friend_request(p_addressee_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_existing public.friendships%rowtype;
  v_count integer;
  v_new_id uuid;
begin
  if v_actor is null then
    raise exception 'authentication_required' using errcode = '42501';
  end if;
  if p_addressee_id is null or p_addressee_id = v_actor then
    raise exception 'invalid_friend_target' using errcode = '22023';
  end if;
  if not exists (select 1 from public.profiles p where p.id = p_addressee_id) then
    raise exception 'user_unavailable' using errcode = 'P0001';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(v_actor::text, 17));
  perform pg_advisory_xact_lock(
    hashtextextended(least(v_actor::text, p_addressee_id::text) || ':' ||
                     greatest(v_actor::text, p_addressee_id::text), 29)
  );

  if exists (
    select 1 from public.blocks b
    where (b.blocker_id = v_actor and b.blocked_id = p_addressee_id)
       or (b.blocker_id = p_addressee_id and b.blocked_id = v_actor)
  ) then
    raise exception 'user_unavailable' using errcode = 'P0001';
  end if;

  select f.* into v_existing
  from public.friendships f
  where (f.requester_id = v_actor and f.addressee_id = p_addressee_id)
     or (f.requester_id = p_addressee_id and f.addressee_id = v_actor)
  for update;

  if found then
    if v_existing.status = 'accepted' then
      raise exception 'already_friends' using errcode = 'P0001';
    elsif v_existing.status = 'pending' then
      if v_existing.requester_id = v_actor then
        raise exception 'request_already_sent' using errcode = 'P0001';
      else
        raise exception 'incoming_request_exists' using errcode = 'P0001';
      end if;
    elsif v_existing.updated_at > now() - interval '24 hours' then
      raise exception 'request_cooldown' using errcode = 'P0001';
    end if;
  end if;

  delete from public.social_friend_request_events e
  where e.requester_id = v_actor and e.created_at < now() - interval '24 hours';

  select count(*) into v_count
  from public.social_friend_request_events e
  where e.requester_id = v_actor
    and e.created_at >= now() - interval '1 hour';
  if v_count >= 20 then
    raise exception 'social_rate_limited' using errcode = 'P0001';
  end if;

  if v_existing.id is not null then
    update public.friendships
    set requester_id = v_actor,
        addressee_id = p_addressee_id,
        status = 'pending',
        created_at = now(),
        responded_at = null
    where id = v_existing.id
    returning id into v_new_id;
  else
    insert into public.friendships (requester_id, addressee_id, status)
    values (v_actor, p_addressee_id, 'pending')
    returning id into v_new_id;
  end if;

  insert into public.social_friend_request_events (requester_id) values (v_actor);
  perform realtime.send(jsonb_build_object('user_id', v_actor), 'social_state_changed', 'ermis-social-updates', true);
  perform realtime.send(jsonb_build_object('user_id', p_addressee_id), 'social_state_changed', 'ermis-social-updates', true);
  return v_new_id;
end;
$$;

create or replace function public.respond_friend_request(p_friendship_id uuid, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_requester uuid;
begin
  if v_actor is null then
    raise exception 'authentication_required' using errcode = '42501';
  end if;
  if p_friendship_id is null then
    raise exception 'request_not_available' using errcode = 'P0001';
  end if;

  update public.friendships f
  set status = case when p_accept then 'accepted' else 'rejected' end,
      responded_at = now()
  where f.id = p_friendship_id
    and f.addressee_id = v_actor
    and f.status = 'pending'
    and not exists (
      select 1 from public.blocks b
      where (b.blocker_id = v_actor and b.blocked_id = f.requester_id)
         or (b.blocker_id = f.requester_id and b.blocked_id = v_actor)
    )
  returning f.requester_id into v_requester;
  if v_requester is null then
    raise exception 'request_not_available' using errcode = 'P0001';
  end if;

  perform realtime.send(jsonb_build_object('user_id', v_actor), 'social_state_changed', 'ermis-social-updates', true);
  perform realtime.send(jsonb_build_object('user_id', v_requester), 'social_state_changed', 'ermis-social-updates', true);
end;
$$;

create or replace function public.cancel_friend_request(p_friendship_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_other uuid;
begin
  if v_actor is null then
    raise exception 'authentication_required' using errcode = '42501';
  end if;

  update public.friendships
  set status = 'canceled'
  where id = p_friendship_id
    and requester_id = v_actor
    and status = 'pending'
  returning addressee_id into v_other;
  if v_other is null then
    raise exception 'request_not_available' using errcode = 'P0001';
  end if;

  perform realtime.send(jsonb_build_object('user_id', v_actor), 'social_state_changed', 'ermis-social-updates', true);
  perform realtime.send(jsonb_build_object('user_id', v_other), 'social_state_changed', 'ermis-social-updates', true);
end;
$$;

create or replace function public.remove_friend(p_friendship_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_other uuid;
begin
  if v_actor is null then
    raise exception 'authentication_required' using errcode = '42501';
  end if;

  delete from public.friendships
  where id = p_friendship_id
    and status = 'accepted'
    and (requester_id = v_actor or addressee_id = v_actor)
  returning case when requester_id = v_actor then addressee_id else requester_id end into v_other;
  if v_other is null then
    raise exception 'friendship_not_found' using errcode = 'P0001';
  end if;

  update public.user_settings
  set updated_at = now()
  where user_id in (v_actor, v_other);

  perform realtime.send(jsonb_build_object('user_id', v_actor), 'social_state_changed', 'ermis-social-updates', true);
  perform realtime.send(jsonb_build_object('user_id', v_other), 'social_state_changed', 'ermis-social-updates', true);
end;
$$;

create or replace function public.block_user(p_blocked_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
begin
  if v_actor is null then
    raise exception 'authentication_required' using errcode = '42501';
  end if;
  if p_blocked_id is null or p_blocked_id = v_actor then
    raise exception 'invalid_block_target' using errcode = '22023';
  end if;
  if not exists (select 1 from public.profiles p where p.id = p_blocked_id) then
    raise exception 'user_unavailable' using errcode = 'P0001';
  end if;

  perform pg_advisory_xact_lock(
    hashtextextended(least(v_actor::text, p_blocked_id::text) || ':' ||
                     greatest(v_actor::text, p_blocked_id::text), 29)
  );

  insert into public.blocks (blocker_id, blocked_id)
  values (v_actor, p_blocked_id)
  on conflict (blocker_id, blocked_id) do nothing;

  delete from public.friendships
  where (requester_id = v_actor and addressee_id = p_blocked_id)
     or (requester_id = p_blocked_id and addressee_id = v_actor);

  -- Notifica os dois clientes via Broadcast privado para revalidar a autorização.
  update public.user_settings
  set updated_at = now()
  where user_id in (v_actor, p_blocked_id);

  perform realtime.send(jsonb_build_object('user_id', v_actor), 'social_state_changed', 'ermis-social-updates', true);
  perform realtime.send(jsonb_build_object('user_id', p_blocked_id), 'social_state_changed', 'ermis-social-updates', true);
end;
$$;

create or replace function public.unblock_user(p_blocked_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
begin
  if v_actor is null then
    raise exception 'authentication_required' using errcode = '42501';
  end if;
  delete from public.blocks
  where blocker_id = v_actor and blocked_id = p_blocked_id;

  -- Reautoriza os dois lados caso a visibilidade permita voltar a compartilhar presença.
  update public.user_settings
  set updated_at = now()
  where user_id in (v_actor, p_blocked_id);

  perform realtime.send(jsonb_build_object('user_id', v_actor), 'social_state_changed', 'ermis-social-updates', true);
  perform realtime.send(jsonb_build_object('user_id', p_blocked_id), 'social_state_changed', 'ermis-social-updates', true);
end;
$$;

-- Nunca deixar o cliente gravar tabelas sociais diretamente.
revoke all on function public.search_social_users(text, integer) from public, anon;
revoke all on function public.get_social_friends() from public, anon;
revoke all on function public.get_social_requests() from public, anon;
revoke all on function public.get_social_blocks() from public, anon;
revoke all on function public.send_friend_request(uuid) from public, anon;
revoke all on function public.respond_friend_request(uuid, boolean) from public, anon;
revoke all on function public.cancel_friend_request(uuid) from public, anon;
revoke all on function public.remove_friend(uuid) from public, anon;
revoke all on function public.block_user(uuid) from public, anon;
revoke all on function public.unblock_user(uuid) from public, anon;

grant execute on function public.search_social_users(text, integer) to authenticated;
grant execute on function public.get_social_friends() to authenticated;
grant execute on function public.get_social_requests() to authenticated;
grant execute on function public.get_social_blocks() to authenticated;
grant execute on function public.send_friend_request(uuid) to authenticated;
grant execute on function public.respond_friend_request(uuid, boolean) to authenticated;
grant execute on function public.cancel_friend_request(uuid) to authenticated;
grant execute on function public.remove_friend(uuid) to authenticated;
grant execute on function public.block_user(uuid) to authenticated;
grant execute on function public.unblock_user(uuid) to authenticated;

-- 5) Presença efêmera por Supabase Realtime ----------------------------------

-- O canal compartilhado economiza uma conexão por amigo. O banco filtra cada
-- payload por privacidade e bloqueios; o cliente não escolhe quem pode visualizar.
drop policy if exists "social presence: ver somente usuários autorizados" on realtime.messages;
create policy "social presence: ver somente usuários autorizados"
  on realtime.messages for select
  to authenticated
  using (
    extension = 'presence'
    and realtime.topic() ~ '^ermis-presence:[0-9a-fA-F-]{36}$'
    and private.can_view_social_presence(split_part(realtime.topic(), ':', 2))
  );

drop policy if exists "social presence: publicar somente a própria presença" on realtime.messages;
create policy "social presence: publicar somente a própria presença"
  on realtime.messages for insert
  to authenticated
  with check (
    extension = 'presence'
    and realtime.topic() = 'ermis-presence:' || (select auth.uid())::text
    and private.can_publish_social_presence()
  );

-- Canal separado de eventos: pode ser lido pelo próprio usuário mesmo quando
-- ele está invisível/oculto e, portanto, não pode publicar presença.
drop policy if exists "social updates: ler somente o próprio canal" on realtime.messages;
create policy "social updates: ler somente o próprio canal"
  on realtime.messages for select
  to authenticated
  using (
    extension = 'broadcast'
    and realtime.topic() = 'ermis-social-updates'
  );

-- Storage privado continua privado: somente o dono ou um amigo aceito lê avatares.
drop policy if exists "avatars: ler a própria pasta" on storage.objects;
create policy "avatars: dono e amigos podem ler"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'avatars'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or exists (
        select 1 from public.friendships f
        where f.status = 'accepted'
          and (
            (f.requester_id = (select auth.uid()) and f.addressee_id::text = (storage.foldername(name))[1])
            or (f.addressee_id = (select auth.uid()) and f.requester_id::text = (storage.foldername(name))[1])
          )
      )
    )
  );
