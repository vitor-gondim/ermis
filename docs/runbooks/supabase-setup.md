# Configurar o Supabase de desenvolvimento (Fase 02)

Você só faz isto uma vez. Use um projeto SÓ de desenvolvimento (spec 7.7): nunca o de produção.

## 1. Criar o projeto

1. Entre em https://supabase.com, crie uma conta e clique em **New project**.
2. Escolha nome (ex.: `ermis-dev`), senha do banco (guarde-a) e a região mais próxima.

## 2. Aplicar a migration

1. No painel, abra **SQL Editor** > **New query**.
2. Cole TODO o conteúdo de `supabase/migrations/20261219000000_identity_profiles.sql` e clique em **Run**.
3. Esperado: "Success. No rows returned". Se der erro, copie a mensagem inteira e me envie.
4. Confira em **Table Editor**: a tabela `profiles` existe e mostra o ícone de RLS ativado.

Não rode `supabase/tests/local_stub.sql` no Supabase. Ele é só para um Postgres local de teste.

### 2.1 Fase 02B: mais duas migrations (rode NESTA ordem, uma de cada vez)

Mesmo caminho do passo 2 (SQL Editor > New query > colar tudo > Run):

1. `supabase/migrations/20261221000000_identity_user_settings.sql` (status e privacidade).
2. `supabase/migrations/20261221000100_identity_avatars_storage.sql` (pasta das fotos).

Esperado em cada uma: "Success". Depois, em **Table Editor** deve existir `user_settings` e em
**Storage** o bucket `avatars` (privado). Quem já tinha conta ganha a linha de `user_settings` sozinho.
Não rode `supabase/tests/local_stub_storage.sql` no Supabase.

## 3. Configurar o Auth

Em **Authentication**:

- **Providers > Email**: mantenha ligado, com **Confirm email** ligado (IDN-004).
- **URL Configuration**:
  - Site URL: `http://localhost:5173`
  - Redirect URLs: adicione `http://localhost:5173/**`
    Sem isto, os links dos e-mails (confirmação e recuperação) não voltam para o app.

Observação: o e-mail embutido do Supabase tem limite baixo de envios por hora. Se aparecer
"Muitas tentativas" durante os testes, aguarde ou use poucos cadastros.

## 4. Chaves no projeto

1. No painel, clique em **Connect** (ou **Project Settings > API Keys**) e copie a **Project URL**
   e a chave **publishable** (começa com `sb_publishable_`).
2. Na raiz do projeto: `cp .env.example .env.local` e preencha os dois valores.
3. NUNCA use a chave `secret` / `service_role` aqui. O `.env.local` já é ignorado pelo Git.
4. Rode `npm run dev` (reinicie se já estava rodando).

## 5. Checklist manual (marque o que funcionou)

- [ ] `/` sem login leva a `/login`.
- [ ] Cadastro com dados válidos mostra "Confirme seu e-mail" e o e-mail chega.
- [ ] Clicar no link do e-mail confirma a conta e você entra no app.
- [ ] Em **Table Editor > profiles** existe a linha, com username em minúsculas.
- [ ] Segundo cadastro com o MESMO username (outro e-mail) é recusado com mensagem clara.
- [ ] Login com senha errada mostra "E-mail ou senha incorretos."
- [ ] Login correto mostra "Olá, <seu nome>" na Home.
- [ ] Sair leva a `/login`, e voltar a `/` pede login de novo.
- [ ] "Esqueci minha senha": o e-mail chega, o link abre `/reset-password` e a nova senha funciona.
- [ ] Abrir o link de recuperação uma segunda vez mostra "Link inválido".

### Checklist da 02B (tela Configurações)

- [ ] Clicar no seu avatar (menu lateral) abre **Configurações**.
- [ ] Trocar o nome e salvar: aparece "Nome salvo." e o nome muda também na Home.
- [ ] Trocar a foto (JPG/PNG/WebP até 2 MB): a foto aparece em Configurações e no menu.
- [ ] Um arquivo errado (ex.: PDF ou imagem maior que 2 MB) mostra erro e não envia.
- [ ] Mudar status e privacidade: aparece "Salvo."; recarregar a página mantém a escolha.
- [ ] Em **Storage > avatars** existe uma pasta com o seu ID e só a foto atual dentro.

## 6. Teste de isolamento (RLS) com duas contas

Cadastre duas contas (A e B). Logado como A, abra o console do navegador e confirme que A só
enxerga o próprio perfil. Os testes SQL automáticos já cobrem isso num Postgres local, mas
confirmar no Supabase real é a prova final.


## 2.2 Fase 03: Social

Depois das migrations da Identity (02A e 02B), rode no SQL Editor:

1. `supabase/migrations/20261221000200_social.sql`.
2. Confirme que existem as tabelas `friendships`, `blocks` e `social_friend_request_events`, todas com RLS ativado.
3. Em **Realtime Settings**, desative **Allow public access to channels** para exigir autorização em todos os canais. A presença usa tópicos privados `ermis-presence:<user_id>` e um canal privado de eventos `ermis-social-updates`; a migration cria policies em `realtime.messages` para controlar publicação, leitura e reautorização. O app limita a 80 tópicos de pessoas por tela para manter folga abaixo do limite de canais por conexão. Essa configuração afeta todos os canais Realtime do projeto.
4. As mudanças de amizade e de privacidade são notificadas por Broadcast privado do banco; não é necessário adicionar as tabelas sociais à publicação `supabase_realtime`.
5. Faça os testes com duas contas reais: A pesquisa B, A envia pedido, B aceita, ambos veem a amizade; A bloqueia B e a amizade desaparece para os dois.
6. Confirme que um usuário bloqueado não aparece na busca e que a presença respeita `everyone`, `friends`, `nobody` e o status `invisible`.

A migration também permite que amigos aceitos leiam os avatares privados uns dos outros. O upload, substituição e exclusão continuam limitados à pasta do próprio usuário. O trigger envia somente o `user_id` no broadcast privado `social_state_changed`, sem expor status nem preferência de visibilidade.

**Importante:** não rode `supabase/tests/local_stub.sql` nem os arquivos `supabase/tests/*.test.sql` no projeto hospedado. Os stubs e testes são exclusivos de Postgres local.


## 2.3 Fase 04 — Communication (mensagens diretas)

Depois de aplicar as migrations Identity (02A/02B) e Social (03), rode no SQL Editor:

1. supabase/migrations/20261231000000_communication_direct_messages.sql.
2. Confirme que conversations, conversation_participants e messages existem e têm RLS ativada.
3. Em Database > Publications, confirme public.messages na publicação supabase_realtime. A migration tenta adicioná-la automaticamente.
4. Mantenha Allow public access to channels desativado em Realtime Settings.
5. Com duas contas amigas, inicie conversa, envie mensagens em ambos os sentidos sem recarregar a página e confirme que o histórico persiste após reload.
6. Use uma terceira conta para confirmar que ela não consegue ler mensagens nem consultar a conversa.
7. Remova a amizade ou bloqueie e confirme que novas consultas ao histórico são negadas. Realtime mantém autorização cacheada pela duração da conexão; teste também após reconectar o canal.

**Importante:** nunca aplique a migration no projeto de produção sem revisão e backup. Não rode os arquivos de teste/stub hospedados.


## 2.4 Atualização de Communication — caixa de entrada privada

A aplicação usa o tópico privado ermis-inbox:<user_id>, e não um tópico por conversa. A policy em realtime.messages permite a cada usuário conectar somente ao próprio tópico. Isso não dá acesso amplo ao conteúdo: cada evento de public.messages continua sujeito à RLS, que exige participação atual, amizade aceita e ausência de bloqueio.

Para configurar: confirme public.messages na publicação supabase_realtime; deixe Allow public access to channels desativado; teste envio/recebimento com duas contas; confirme que uma terceira conta não recebe nem consulta mensagens; bloqueie/remova a amizade, reconecte os canais e confirme que novas consultas são negadas.

Os testes communication.test.sql, identity_profiles.test.sql e social.test.sql usam transações e revertem os dados. Execute-os somente em Postgres local/de desenvolvimento. local_stub.sql e local_stub_storage.sql são exclusivos do PostgreSQL genérico do CI.
