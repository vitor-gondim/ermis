-- Communication: persistência, autorização, RLS e contagem de não lidas.
-- Pré-requisitos: local_stub.sql, local_stub_storage.sql e todas as migrations do diretório.
-- Execute como administrador em Postgres local. Tudo é revertido com ROLLBACK.
-- Nunca rode local_stub.sql ou este arquivo no banco Supabase hospedado.

begin;

insert into auth.users (id, email, raw_user_meta_data) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'message-a@test.dev', '{"username":"message_a"}'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'message-b@test.dev', '{"username":"message_b"}'),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'message-c@test.dev', '{"username":"message_c"}');

insert into public.friendships (requester_id, addressee_id, status)
values (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  'accepted'
);

insert into public.conversations (id, user_one_id, user_two_id, created_by)
values (
  'dddddddd-dddd-dddd-dddd-dddddddddddd',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
);

insert into public.conversation_participants (conversation_id, user_id)
values
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');

-- O teste inteiro roda em uma transação (now() é constante nela); deixe B com leitura anterior.
update public.conversation_participants
set last_read_at = now() - interval '10 minutes'
where conversation_id = 'dddddddd-dddd-dddd-dddd-dddddddddddd';

insert into realtime.messages (topic, extension, payload, event, private)
values
  ('ermis-inbox:aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'broadcast', '{"test":true}', 'test', true),
  ('ermis-inbox:bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'broadcast', '{"test":true}', 'test', true);

-- A abre/reutiliza a conversa, envia e só lê o próprio inbox.
set local role authenticated;
select set_config('request.jwt.claim.sub', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', true);
select set_config('realtime.topic', 'ermis-inbox:aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', true);

do $$
declare
  v_conversation_id uuid;
  v_repeated_id uuid;
  v_count integer;
  v_unread integer;
  v_denied boolean := false;
begin
  v_conversation_id := public.start_direct_conversation('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');
  v_repeated_id := public.start_direct_conversation('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');

  assert v_conversation_id = 'dddddddd-dddd-dddd-dddd-dddddddddddd',
    'a conversa existente deveria ser reutilizada';
  assert v_repeated_id = v_conversation_id,
    'abrir a conversa novamente não pode criar duplicata';
  assert (select count(*) from public.get_my_conversations()) = 1,
    'A deveria ver a conversa na caixa de entrada';

  perform public.send_direct_message(v_conversation_id, 'Olá, B!');
  select count(*) into v_count
    from public.get_direct_messages(v_conversation_id, null, null, 50);
  assert v_count = 1, 'a mensagem precisa aparecer no histórico';

  select unread_count into v_unread
    from public.get_my_conversations() c
    where c.conversation_id = v_conversation_id;
  assert v_unread = 0, 'A não deve contar a própria mensagem como não lida';

  assert (select count(*) from realtime.messages
    where topic = 'ermis-inbox:aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa') = 1,
    'A deve poder entrar no próprio canal inbox';
  perform set_config('realtime.topic', 'ermis-inbox:bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', true);
  assert (select count(*) from realtime.messages
    where topic = 'ermis-inbox:bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb') = 0,
    'A não pode entrar no canal inbox de B';
  perform set_config('realtime.topic', 'ermis-inbox:aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', true);

  begin
    insert into public.messages (conversation_id, sender_id, content)
    values (v_conversation_id, auth.uid(), 'insert direto não permitido');
  exception when insufficient_privilege then
    v_denied := true;
  end;
  assert v_denied, 'o cliente não pode inserir mensagens diretamente na tabela';
end $$;

-- A permanece sem abrir a conversa enquanto B responde.
reset role;
update public.conversation_participants
set last_read_at = now() - interval '10 minutes'
where conversation_id = 'dddddddd-dddd-dddd-dddd-dddddddddddd'
  and user_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';

-- B recebe histórico, contador de não lidas e responde.
set local role authenticated;
select set_config('request.jwt.claim.sub', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', true);
select set_config('realtime.topic', 'ermis-inbox:bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', true);

do $$
declare
  v_count integer;
  v_unread integer;
begin
  select count(*) into v_count
    from public.get_direct_messages('dddddddd-dddd-dddd-dddd-dddddddddddd', null, null, 50);
  assert v_count = 1, 'B deve conseguir ler a mensagem de A';

  select unread_count into v_unread
    from public.get_my_conversations() c
    where c.conversation_id = 'dddddddd-dddd-dddd-dddd-dddddddddddd';
  assert v_unread = 1, 'B deve ver uma mensagem não lida';

  perform public.send_direct_message(
    'dddddddd-dddd-dddd-dddd-dddddddddddd',
    'Oi, A!'
  );
  select count(*) into v_count
    from public.get_direct_messages('dddddddd-dddd-dddd-dddd-dddddddddddd', null, null, 50);
  assert v_count = 2, 'B deve ver a resposta no histórico';

  assert (select count(*) from realtime.messages
    where topic = 'ermis-inbox:bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb') = 1,
    'B deve poder entrar no próprio canal inbox';
end $$;

-- A recebe a resposta, vê uma não lida e marca a conversa como lida.
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', true);

do $$
declare
  v_count integer;
  v_unread integer;
begin
  select count(*) into v_count
    from public.get_direct_messages('dddddddd-dddd-dddd-dddd-dddddddddddd', null, null, 50);
  assert v_count = 2, 'A deve ver a resposta de B';

  select unread_count into v_unread
    from public.get_my_conversations() c
    where c.conversation_id = 'dddddddd-dddd-dddd-dddd-dddddddddddd';
  assert v_unread = 1, 'A deve ver a resposta de B como não lida';

  perform public.mark_direct_conversation_read('dddddddd-dddd-dddd-dddd-dddddddddddd');
  select unread_count into v_unread
    from public.get_my_conversations() c
    where c.conversation_id = 'dddddddd-dddd-dddd-dddd-dddddddddddd';
  assert v_unread = 0, 'marcar como lida deve zerar a contagem';
end $$;

-- C não participa e não é amigo: não consulta, não inicia e não envia mensagens.
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', 'cccccccc-cccc-cccc-cccc-cccccccccccc', true);
select set_config('realtime.topic', 'ermis-inbox:aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', true);

do $$
declare
  v_count integer;
  v_denied boolean := false;
begin
  select count(*) into v_count
    from public.messages
    where conversation_id = 'dddddddd-dddd-dddd-dddd-dddddddddddd';
  assert v_count = 0, 'RLS não pode expor mensagens a uma terceira conta';

  select count(*) into v_count from public.get_my_conversations();
  assert v_count = 0, 'C não deve ver a conversa na caixa de entrada';

  assert (select count(*) from realtime.messages
    where topic = 'ermis-inbox:aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa') = 0,
    'C não pode entrar no inbox de A';

  begin
    perform public.get_direct_messages('dddddddd-dddd-dddd-dddd-dddddddddddd', null, null, 50);
  exception when sqlstate 'P0001' then
    v_denied := true;
  end;
  assert v_denied, 'a RPC de histórico deve negar quem não participa';

  v_denied := false;
  begin
    perform public.start_direct_conversation('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa');
  exception when sqlstate 'P0001' then
    v_denied := true;
  end;
  assert v_denied, 'C não pode iniciar conversa sem amizade aceita';

  v_denied := false;
  begin
    perform public.send_direct_message(
      'dddddddd-dddd-dddd-dddd-dddddddddddd',
      'mensagem não autorizada'
    );
  exception when sqlstate 'P0001' then
    v_denied := true;
  end;
  assert v_denied, 'C não pode enviar mensagem para conversa alheia';
end $$;

-- Bloquear A/B remove a amizade e revoga o acesso ao histórico para ambos.
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', true);

do $$
declare
  v_denied boolean := false;
begin
  perform public.block_user('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');

  assert not private.can_access_direct_conversation(
    'dddddddd-dddd-dddd-dddd-dddddddddddd'
  ), 'o bloqueio deve revogar a autorização no helper';

  begin
    perform public.get_direct_messages('dddddddd-dddd-dddd-dddd-dddddddddddd', null, null, 50);
  exception when sqlstate 'P0001' then
    v_denied := true;
  end;
  assert v_denied, 'A não pode ler histórico depois de bloquear B';

  v_denied := false;
  begin
    perform public.start_direct_conversation('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');
  exception when sqlstate 'P0001' then
    v_denied := true;
  end;
  assert v_denied, 'A não pode iniciar conversa com usuário bloqueado';

  assert (select count(*) from public.get_my_conversations()) = 0,
    'a conversa bloqueada deve sair da caixa de entrada';
end $$;

reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', true);

do $$
declare
  v_denied boolean := false;
begin
  assert not private.can_access_direct_conversation(
    'dddddddd-dddd-dddd-dddd-dddddddddddd'
  ), 'B também perde acesso quando A o bloqueia';

  begin
    perform public.get_direct_messages('dddddddd-dddd-dddd-dddd-dddddddddddd', null, null, 50);
  exception when sqlstate 'P0001' then
    v_denied := true;
  end;
  assert v_denied, 'B também não pode ler o histórico depois do bloqueio';
end $$;

-- Anon não consegue executar as RPCs.
reset role;
set local role anon;

do $$
declare
  v_denied boolean := false;
begin
  begin
    perform public.get_my_conversations();
  exception when insufficient_privilege then
    v_denied := true;
  end;
  assert v_denied, 'anon não pode executar RPCs de Communication';
end $$;

reset role;
rollback;

select 'communication: todos os testes passaram' as resultado;
