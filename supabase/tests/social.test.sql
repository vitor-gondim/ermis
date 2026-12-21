-- Testes do módulo Social (docs/specs/social.md).
-- Pré-requisitos: local_stub.sql, local_stub_storage.sql, as 3 migrations Identity e social migration.
-- Execute em Postgres local como administrador; todos os dados são revertidos.

begin;

insert into auth.users (id, email, raw_user_meta_data) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'social-a@test.dev', '{"username":"alice"}'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'social-b@test.dev', '{"username":"bob"}');

-- A busca devolve somente os campos mínimos e a solicitação é criada pelo RPC.
set local role authenticated;
select set_config('request.jwt.claim.sub', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', true);
select set_config('realtime.topic', 'ermis-presence:aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', true);

do $$
declare
  found_count integer;
  denied boolean := false;
begin
  select count(*) into found_count from public.search_social_users('bob', 20);
  assert found_count = 1, 'A deveria encontrar B pelo username';
  assert (select username from public.search_social_users('bob', 20)) = 'bob',
    'a busca deveria devolver o username público';
  assert (select avatar_path from public.search_social_users('bob', 20)) is null,
    'a busca não deve expor avatar de não-amigo';

  perform public.send_friend_request('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');
  assert (select count(*) from public.friendships where requester_id = auth.uid() and status = 'pending') = 1,
    'o pedido deve ficar pendente';

  begin
    insert into public.friendships (requester_id, addressee_id)
    values (auth.uid(), 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');
  exception when insufficient_privilege then denied := true;
  end;
  assert denied, 'o cliente não pode inserir amizades diretamente';

  denied := false;
  begin
    insert into public.blocks (blocker_id, blocked_id)
    values (auth.uid(), 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');
  exception when insufficient_privilege then denied := true;
  end;
  assert denied, 'o cliente não pode inserir bloqueios diretamente';
end $$;

-- B recebe e aceita a solicitação.
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', true);
select set_config('realtime.topic', 'ermis-presence:aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', true);

do $$
declare
  v_friendship uuid;
begin
  assert (select count(*) from public.get_social_requests() where direction = 'incoming') = 1,
    'B deveria ver uma solicitação recebida';
  select id into v_friendship from public.friendships
    where requester_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
      and addressee_id = auth.uid() and status = 'pending';
  perform public.respond_friend_request(v_friendship, true);
  assert (select count(*) from public.get_social_friends()) = 1,
    'B deveria ver A na lista de amigos';
end $$;

-- A também vê a amizade; presença publicada fica visível para B enquanto são amigos.
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', true);
select set_config('realtime.topic', 'ermis-presence:aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', true);

do $$
begin
  assert (select count(*) from public.get_social_friends()) = 1,
    'A deveria ver B na lista de amigos';
  assert private.can_publish_social_presence(), 'A pode publicar presença com as preferências padrão';
  insert into realtime.messages (topic, extension, payload)
  values ('ermis-presence:aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'presence', jsonb_build_object('online', true));
end $$;

reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', true);
select set_config('realtime.topic', 'ermis-presence:aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', true);

do $$
begin
  assert private.can_view_social_presence('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
    'B deveria ver presença de A como amigo';
  assert (select count(*) from realtime.messages where topic = 'ermis-presence:aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa') = 1,
    'B deveria ler o payload de presença autorizado';
  perform public.block_user('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa');
  assert (select count(*) from public.get_social_friends()) = 0,
    'bloquear deve remover a amizade';
  assert not private.can_view_social_presence('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
    'bloqueio deve ocultar presença';
  assert (select count(*) from realtime.messages where topic = 'ermis-presence:aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa') = 0,
    'RLS deve esconder a presença após o bloqueio';
  assert (select count(*) from public.get_social_blocks()) = 1,
    'B deve ver o bloqueio que criou';

  perform set_config('realtime.topic', 'ermis-social-updates', true);
  assert (select count(*) from realtime.messages
    where topic = 'ermis-social-updates' and event = 'social_state_changed') >= 1,
    'B deve receber o evento mínimo de reautorização';
  begin
    insert into realtime.messages (topic, extension, payload, event, private)
    values ('ermis-social-updates', 'broadcast', '{}', 'forged_event', true);
    raise exception 'cliente não deveria conseguir publicar no canal global de eventos';
  exception when insufficient_privilege then
    null;
  end;
  perform set_config('realtime.topic', 'ermis-presence:aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', true);

  -- O bloqueado não pode publicar no tópico privado de outra conta.
  begin
    insert into realtime.messages (topic, extension, payload)
    values ('ermis-presence:aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'presence', '{"online":true}');
    raise exception 'B não deveria conseguir publicar no tópico de A';
  exception when insufficient_privilege then
    null;
  end;
end $$;

-- A não consegue mais encontrar B; status invisível também impede publicação de presença.
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', true);
select set_config('realtime.topic', 'ermis-presence:aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', true);

do $$
begin
  assert (select count(*) from public.search_social_users('bob', 20)) = 0,
    'usuário bloqueado não deve aparecer na busca';
  update public.user_settings set presence_status = 'invisible' where user_id = auth.uid();
  assert not private.can_publish_social_presence(),
    'status invisível não pode publicar presença';
end $$;

-- Anon não executa RPC social.
reset role;
set local role anon;
do $$
declare
  denied boolean := false;
begin
  begin
    perform public.search_social_users('bob', 20);
  exception when insufficient_privilege then denied := true;
  end;
  assert denied, 'anon não pode executar busca social';
end $$;

reset role;
rollback;

select 'social: todos os testes passaram' as resultado;
