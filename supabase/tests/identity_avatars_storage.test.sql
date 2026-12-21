-- Testes do bucket de avatares e do caminho do avatar no perfil (docs/specs/identity-profile.md).
-- Pré-requisito: todas as migrations de identity aplicadas. Transação com rollback no final.

begin;

insert into auth.users (id, email, raw_user_meta_data) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'a@test.dev', '{"username":"alice"}'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'b@test.dev', '{"username":"bob"}');

-- Arquivo de B, criado pelo administrador
insert into storage.objects (bucket_id, name) values ('avatars', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb/foto.png');

-- 1) Configuração do bucket: privado, 2 MB, só imagens
do $$
declare
  b record;
begin
  select * into b from storage.buckets where id = 'avatars';
  assert found, 'bucket avatars deveria existir';
  assert b.public = false, 'bucket deveria ser privado';
  assert b.file_size_limit = 2097152, 'limite deveria ser 2 MB';
  assert b.allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'], 'só jpeg, png e webp';
end $$;

-- 2) Usuário A
set local role authenticated;
select set_config('request.jwt.claim.sub', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', true);

do $$
declare
  denied boolean;
  n integer;
begin
  -- grava na própria pasta
  insert into storage.objects (bucket_id, name) values ('avatars', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/foto.png');

  -- não grava na pasta de B
  denied := false;
  begin
    insert into storage.objects (bucket_id, name) values ('avatars', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb/invasor.png');
  exception when insufficient_privilege then denied := true; end;
  assert denied, 'A não pode gravar na pasta de B';

  -- não grava na raiz nem em outro bucket
  denied := false;
  begin
    insert into storage.objects (bucket_id, name) values ('avatars', 'solto.png');
  exception when insufficient_privilege then denied := true; end;
  assert denied, 'A não pode gravar fora da própria pasta';

  -- só enxerga o próprio arquivo
  assert (select count(*) from storage.objects where bucket_id = 'avatars') = 1, 'A deveria ver só o próprio arquivo';

  -- não altera nem apaga o arquivo de B (0 linhas afetadas)
  update storage.objects set name = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/roubado.png'
    where name = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb/foto.png';
  get diagnostics n = row_count;
  assert n = 0, 'A não pode mover arquivo de B para a própria pasta';

  delete from storage.objects where name = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb/foto.png';
  get diagnostics n = row_count;
  assert n = 0, 'A não pode apagar arquivo de B';

  -- não passa o próprio arquivo para a pasta de B
  denied := false;
  begin
    update storage.objects set name = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb/x.png'
      where name = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/foto.png';
  exception when insufficient_privilege then denied := true; end;
  assert denied, 'A não pode mover o próprio arquivo para a pasta de B';

  -- apaga o próprio
  delete from storage.objects where name = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/foto.png';
  get diagnostics n = row_count;
  assert n = 1, 'A deveria conseguir apagar o próprio arquivo';
end $$;

-- 3) Caminho do avatar no perfil: só a própria pasta
do $$
declare
  denied boolean := false;
begin
  update public.profiles set avatar_path = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/foto.png'
    where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  assert (select avatar_path from public.profiles) = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/foto.png', 'avatar_path próprio deveria ser aceito';

  begin
    update public.profiles set avatar_path = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb/foto.png'
      where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  exception when check_violation then denied := true; end;
  assert denied, 'avatar_path apontando para a pasta de B deveria ser recusado';

  update public.profiles set avatar_path = null where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  assert (select avatar_path from public.profiles) is null, 'remover o avatar (null) deveria ser aceito';
end $$;

-- 4) Visitante não vê nenhum arquivo
reset role;
insert into storage.objects (bucket_id, name) values ('avatars', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb/outra.png');
set local role anon;
do $$
begin
  assert (select count(*) from storage.objects) = 0, 'anon não pode ver arquivos do bucket';
end $$;

reset role;
rollback;

select 'identity_avatars_storage: todos os testes passaram' as resultado;
