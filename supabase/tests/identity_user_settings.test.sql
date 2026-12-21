-- Testes do banco para user_settings (docs/specs/identity-profile.md).
-- Pré-requisito: as migrations 02A e 02B (user_settings) já aplicadas.
-- Roda numa transação e desfaz tudo no final. Rode como administrador (papel "postgres").

begin;

insert into auth.users (id, email, raw_user_meta_data) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'a@test.dev', '{"username":"alice"}'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'b@test.dev', '{"username":"bob"}');

-- 1) Conta nova ganha configurações com os padrões
do $$
begin
  assert (select presence_status from public.user_settings where user_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa') = 'online',
    'status padrão deveria ser online';
  assert (select presence_visibility from public.user_settings where user_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa') = 'friends',
    'visibilidade padrão deveria ser friends';
end $$;

-- 2) A instrução de preenchimento (usada na migration) recria linhas que faltam e não duplica
do $$
begin
  delete from public.user_settings where user_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
  insert into public.user_settings (user_id) select id from public.profiles on conflict (user_id) do nothing;
  assert (select count(*) from public.user_settings where user_id in
    ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb')) = 2,
    'o preenchimento deveria recriar a linha que faltava, sem duplicar';
end $$;

-- 3) Usuário A: lê só a própria linha
set local role authenticated;
select set_config('request.jwt.claim.sub', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', true);

do $$
begin
  assert (select count(*) from public.user_settings) = 1, 'A deveria ver só 1 linha de configurações';
  assert (select user_id from public.user_settings) = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'a linha visível deveria ser a de A';
end $$;

-- 4) A altera as próprias preferências, mas não as de B
do $$
declare
  n integer;
begin
  update public.user_settings set presence_status = 'busy', presence_visibility = 'nobody'
    where user_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  get diagnostics n = row_count;
  assert n = 1, 'A deveria conseguir alterar as próprias preferências';
  assert (select presence_status from public.user_settings) = 'busy', 'status deveria ter virado busy';

  update public.user_settings set presence_status = 'away' where user_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
  get diagnostics n = row_count;
  assert n = 0, 'A não pode alterar as configurações de B';
end $$;

-- 5) Operações proibidas ou inválidas
do $$
declare
  denied boolean;
begin
  denied := false;
  begin
    update public.user_settings set presence_status = 'dormindo' where user_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  exception when invalid_text_representation then denied := true; end;
  assert denied, 'valor de status inválido deveria ser recusado';

  denied := false;
  begin
    update public.user_settings set user_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb' where user_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  exception when insufficient_privilege then denied := true; end;
  assert denied, 'mudar user_id deveria ser negado';

  denied := false;
  begin
    insert into public.user_settings (user_id) values (gen_random_uuid());
  exception when insufficient_privilege then denied := true; end;
  assert denied, 'insert direto deveria ser negado';

  denied := false;
  begin
    delete from public.user_settings where user_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  exception when insufficient_privilege then denied := true; end;
  assert denied, 'delete deveria ser negado';
end $$;

-- 6) Visitante não lê nada
reset role;
set local role anon;
do $$
declare
  denied boolean := false;
begin
  begin
    perform 1 from public.user_settings;
  exception when insufficient_privilege then denied := true; end;
  assert denied, 'anon não pode ler user_settings';
end $$;

reset role;
rollback;

select 'identity_user_settings: todos os testes passaram' as resultado;
