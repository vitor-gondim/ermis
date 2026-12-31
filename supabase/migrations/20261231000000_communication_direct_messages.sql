-- Communication: mensagens diretas persistentes para amigos.
-- Requer Identity 02A/02B e Social 03 aplicadas na ordem do runbook.

create schema if not exists private;
grant usage on schema private to authenticated;

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_one_id uuid not null references auth.users(id) on delete cascade,
  user_two_id uuid not null references auth.users(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_message_at timestamptz,
  constraint conversations_not_self check (user_one_id <> user_two_id),
  constraint conversations_pair_order check (user_one_id < user_two_id),
  constraint conversations_pair_unique unique (user_one_id, user_two_id),
  constraint conversations_creator_is_member check (created_by in (user_one_id, user_two_id))
);

create table public.conversation_participants (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  last_read_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now(),
  constraint messages_content_length check (char_length(content) between 1 and 4000)
);

create index messages_conversation_created_idx
  on public.messages(conversation_id, created_at desc, id desc);
create index conversation_participants_user_idx
  on public.conversation_participants(user_id, conversation_id);

create or replace function private.can_access_direct_conversation(p_conversation_id uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.conversations c
    join public.conversation_participants cp
      on cp.conversation_id = c.id and cp.user_id = (select auth.uid())
    join public.friendships f
      on f.status = 'accepted'
     and (
       (f.requester_id = c.user_one_id and f.addressee_id = c.user_two_id)
       or (f.requester_id = c.user_two_id and f.addressee_id = c.user_one_id)
     )
    where c.id = p_conversation_id
      and not exists (
        select 1 from public.blocks b
        where (b.blocker_id = c.user_one_id and b.blocked_id = c.user_two_id)
           or (b.blocker_id = c.user_two_id and b.blocked_id = c.user_one_id)
      )
  );
$$;

revoke all on function private.can_access_direct_conversation(uuid) from public, anon;
grant execute on function private.can_access_direct_conversation(uuid) to authenticated;

alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages enable row level security;

create policy "conversations: only current authorized participants"
  on public.conversations for select to authenticated
  using (private.can_access_direct_conversation(id));

create policy "conversation participants: only current authorized participants"
  on public.conversation_participants for select to authenticated
  using (private.can_access_direct_conversation(conversation_id));

create policy "messages: only current authorized participants"
  on public.messages for select to authenticated
  using (private.can_access_direct_conversation(conversation_id));

revoke all on public.conversations from anon, authenticated;
revoke all on public.conversation_participants from anon, authenticated;
revoke all on public.messages from anon, authenticated;
grant select on public.conversations, public.conversation_participants, public.messages to authenticated;

create or replace function public.start_direct_conversation(p_other_user_id uuid)
returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_one uuid;
  v_two uuid;
  v_conversation_id uuid;
begin
  if v_actor is null then
    raise exception 'authentication_required' using errcode = '42501';
  end if;
  if p_other_user_id is null or p_other_user_id = v_actor then
    raise exception 'invalid_conversation_target' using errcode = '22023';
  end if;
  if not exists (
    select 1 from public.friendships f
    where f.status = 'accepted'
      and ((f.requester_id = v_actor and f.addressee_id = p_other_user_id)
        or (f.requester_id = p_other_user_id and f.addressee_id = v_actor))
  ) or exists (
    select 1 from public.blocks b
    where (b.blocker_id = v_actor and b.blocked_id = p_other_user_id)
       or (b.blocker_id = p_other_user_id and b.blocked_id = v_actor)
  ) then
    raise exception 'direct_conversation_not_available' using errcode = 'P0001';
  end if;

  v_one := least(v_actor, p_other_user_id);
  v_two := greatest(v_actor, p_other_user_id);
  insert into public.conversations(user_one_id, user_two_id, created_by)
  values (v_one, v_two, v_actor)
  on conflict(user_one_id, user_two_id)
  do update set updated_at = now()
  returning id into v_conversation_id;

  insert into public.conversation_participants(conversation_id, user_id)
  values (v_conversation_id, v_one), (v_conversation_id, v_two)
  on conflict(conversation_id, user_id) do nothing;
  return v_conversation_id;
end;
$$;

create or replace function public.get_my_conversations()
returns table (
  conversation_id uuid,
  other_user_id uuid,
  username text,
  display_name text,
  avatar_path text,
  last_message_content text,
  last_message_at timestamptz,
  unread_count integer
)
language sql stable security definer
set search_path = ''
as $$
  select
    c.id,
    p.id,
    p.username,
    p.display_name,
    p.avatar_path,
    (select left(m.content, 120) from public.messages m
      where m.conversation_id = c.id order by m.created_at desc, m.id desc limit 1),
    (select m.created_at from public.messages m
      where m.conversation_id = c.id order by m.created_at desc, m.id desc limit 1),
    (select count(*)::integer from public.messages m
      where m.conversation_id = c.id and m.sender_id <> (select auth.uid())
        and m.created_at > cp.last_read_at)
  from public.conversations c
  join public.conversation_participants cp
    on cp.conversation_id = c.id and cp.user_id = (select auth.uid())
  join public.profiles p
    on p.id = case when c.user_one_id = (select auth.uid()) then c.user_two_id else c.user_one_id end
  where private.can_access_direct_conversation(c.id)
  order by coalesce(c.last_message_at, c.created_at) desc, c.id;
$$;

create or replace function public.get_direct_messages(
  p_conversation_id uuid,
  p_before_created_at timestamptz default null,
  p_before_id uuid default null,
  p_limit integer default 50
)
returns table (
  id uuid,
  conversation_id uuid,
  sender_id uuid,
  content text,
  created_at timestamptz,
  username text,
  display_name text,
  avatar_path text
)
language plpgsql stable security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'authentication_required' using errcode = '42501';
  end if;
  if not private.can_access_direct_conversation(p_conversation_id) then
    raise exception 'conversation_not_available' using errcode = 'P0001';
  end if;

  return query
  with page as (
    select m.* from public.messages m
    where m.conversation_id = p_conversation_id
      and (
        p_before_created_at is null
        or (p_before_id is not null and (m.created_at, m.id) < (p_before_created_at, p_before_id))
      )
    order by m.created_at desc, m.id desc
    limit least(greatest(coalesce(p_limit, 50), 1), 100)
  )
  select page.id, page.conversation_id, page.sender_id, page.content, page.created_at,
         p.username, p.display_name, p.avatar_path
  from page join public.profiles p on p.id = page.sender_id
  order by page.created_at, page.id;
end;
$$;

create or replace function public.send_direct_message(p_conversation_id uuid, p_content text)
returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_content text := trim(coalesce(p_content, ''));
  v_message_id uuid;
begin
  if v_actor is null then
    raise exception 'authentication_required' using errcode = '42501';
  end if;
  if char_length(v_content) not between 1 and 4000 then
    raise exception 'invalid_message_content' using errcode = '22023';
  end if;
  if not private.can_access_direct_conversation(p_conversation_id) then
    raise exception 'conversation_not_available' using errcode = 'P0001';
  end if;

  insert into public.messages(conversation_id, sender_id, content)
  values (p_conversation_id, v_actor, v_content)
  returning id into v_message_id;

  update public.conversations
  set last_message_at = now(), updated_at = now()
  where id = p_conversation_id;

  update public.conversation_participants
  set last_read_at = now()
  where conversation_id = p_conversation_id and user_id = v_actor;
  return v_message_id;
end;
$$;

create or replace function public.mark_direct_conversation_read(p_conversation_id uuid)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'authentication_required' using errcode = '42501';
  end if;
  if not private.can_access_direct_conversation(p_conversation_id) then
    raise exception 'conversation_not_available' using errcode = 'P0001';
  end if;
  update public.conversation_participants
  set last_read_at = now()
  where conversation_id = p_conversation_id and user_id = auth.uid();
end;
$$;

revoke all on function public.start_direct_conversation(uuid) from public, anon;
revoke all on function public.get_my_conversations() from public, anon;
revoke all on function public.get_direct_messages(uuid, timestamptz, uuid, integer) from public, anon;
revoke all on function public.send_direct_message(uuid, text) from public, anon;
revoke all on function public.mark_direct_conversation_read(uuid) from public, anon;
grant execute on function public.start_direct_conversation(uuid) to authenticated;
grant execute on function public.get_my_conversations() to authenticated;
grant execute on function public.get_direct_messages(uuid, timestamptz, uuid, integer) to authenticated;
grant execute on function public.send_direct_message(uuid, text) to authenticated;
grant execute on function public.mark_direct_conversation_read(uuid) to authenticated;

-- Para Postgres Changes, a autorização do registro é aplicada pela RLS de public.messages.
-- O tópico privado exige que o usuário seja participante autorizado ao conectar.
create policy "communication: join own authorized conversation channel"
  on realtime.messages for select to authenticated
  using (
    realtime.topic() ~ '^ermis-conversation:[0-9a-fA-F-]{36}$'
    and private.can_access_direct_conversation(split_part(realtime.topic(), ':', 2)::uuid)
  );

do $$
begin
  if exists(select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists(
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public' and tablename = 'messages'
     ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end;
$$;
