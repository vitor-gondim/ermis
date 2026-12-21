-- Testes do banco para Identity (docs/specs/identity-auth.md).
-- Roda dentro de uma transação e desfaz tudo no final (rollback): não deixa dados.
-- Rode como administrador (papel "postgres"): psql -v ON_ERROR_STOP=1 -f este_arquivo.sql
-- Qualquer falha interrompe o script com a mensagem do teste que quebrou.

begin;

-- Dois usuários de teste. O primeiro usa username com espaços e maiúsculas (deve ser normalizado).
insert into auth.users (id, email, raw_user_meta_data) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'a@test.dev', '{"username":"  Alice_01 ","display_name":"Alice"}'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'b@test.dev', '{"username":"bob"}');

-- 1) Trigger cria o perfil, normaliza o username e usa o username como nome se não houver display_name
do $$
begin
  assert (select username from public.profiles where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa') = 'alice_01',
    'username deveria ser normalizado para alice_01';
  assert (select display_name from public.profiles where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa') = 'Alice',
    'display_name deveria ser Alice';
  assert (select display_name from public.profiles where id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb') = 'bob',
    'sem display_name, deveria usar o username';
end $$;

-- 2) Username repetido (mesmo com maiúsculas) derruba o cadastro inteiro: nenhuma conta órfã
do $$
declare
  failed boolean := false;
begin
  begin
    insert into auth.users (id, email, raw_user_meta_data)
    values (gen_random_uuid(), 'dup@test.dev', '{"username":"ALICE_01"}');
  exception when unique_violation then
    failed := true;
  end;
  assert failed, 'username repetido deveria falhar com unique_violation';
  assert not exists (select 1 from auth.users where email = 'dup@test.dev'),
    'não pode sobrar conta sem perfil';
end $$;

-- 3) Usernames inválidos são recusados pelo banco (curto, caractere proibido, longo, ausente)
do $$
declare
  bad text;
  failed boolean;
begin
  foreach bad in array array['ab', 'bad name!', 'abcdefghijklmnopqrstu', '']
  loop
    failed := false;
    begin
      insert into auth.users (id, email, raw_user_meta_data)
      values (gen_random_uuid(), 'x@test.dev', jsonb_build_object('username', bad));
    exception when check_violation then
      failed := true;
    end;
    assert failed, format('username %L deveria ser recusado', bad);
  end loop;
end $$;

-- 4) Usuário A só enxerga o próprio perfil (RLS)
set local role authenticated;
select set_config('request.jwt.claim.sub', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', true);

do $$
begin
  assert (select count(*) from public.profiles) = 1, 'A deveria ver exatamente 1 perfil';
  assert (select username from public.profiles) = 'alice_01', 'o perfil visível deveria ser o de A';
  assert (select count(*) from public.profiles where id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb') = 0,
    'A não pode ver o perfil de B';
end $$;

-- 5) A atualiza o próprio nome, mas não consegue alterar o perfil de B (0 linhas afetadas)
do $$
declare
  n integer;
begin
  update public.profiles set display_name = 'Alice Nova' where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  get diagnostics n = row_count;
  assert n = 1, 'A deveria conseguir editar o próprio display_name';

  update public.profiles set display_name = 'Hackeado' where id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
  get diagnostics n = row_count;
  assert n = 0, 'A não pode editar o perfil de B';
end $$;

-- 6) Operações proibidas ao cliente: mudar username, mudar id, inserir, apagar, chamar a função da trigger
do $$
declare
  denied boolean;
begin
  denied := false;
  begin
    update public.profiles set username = 'novo_nome' where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  exception when insufficient_privilege then denied := true; end;
  assert denied, 'mudar username deveria ser negado';

  denied := false;
  begin
    update public.profiles set id = gen_random_uuid() where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  exception when insufficient_privilege then denied := true; end;
  assert denied, 'mudar id deveria ser negado';

  denied := false;
  begin
    insert into public.profiles (id, username, display_name)
    values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'outro', 'Outro');
  exception when insufficient_privilege then denied := true; end;
  assert denied, 'insert direto deveria ser negado';

  denied := false;
  begin
    delete from public.profiles where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  exception when insufficient_privilege then denied := true; end;
  assert denied, 'delete deveria ser negado';

  denied := false;
  begin
    perform public.handle_new_user();
  exception when insufficient_privilege then denied := true; end;
  assert denied, 'a função da trigger não pode ser chamada pelo cliente';
end $$;

-- 7) Visitante (anon) não lê nada
reset role;
set local role anon;
do $$
declare
  denied boolean := false;
begin
  begin
    perform 1 from public.profiles;
  exception when insufficient_privilege then denied := true; end;
  assert denied, 'anon não pode ler profiles';
end $$;

reset role;

rollback;

select 'identity_profiles: todos os testes passaram' as resultado;
