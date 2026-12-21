# Identity — Conta, login e perfil base (Fase 02A)

## Status

Implemented em código e testes automatizados. Pendente: validação manual contra um projeto Supabase real
(checklist em `docs/runbooks/supabase-setup.md`). Passa a "Approved/Implemented" depois dessa validação.

## Problema

Hoje o Ermis não sabe quem é o usuário. Sem contas reais não há amigos, conversas nem permissões.

## Objetivo

Um usuário consegue criar conta, entrar, sair e recuperar a senha. Cada conta tem um perfil
com username único. As rotas do app só abrem para quem está logado.

## Fora de escopo (vai para a 02B)

Editar perfil, avatar (Storage), status de presença, `user_settings` e preferências de privacidade.
Também fora: OAuth Google (IDN-005, P1), 2FA (IDN-006, P1), alteração de username.

## Requisitos atendidos

IDN-001, IDN-002, IDN-003, IDN-004, IDN-007, IDN-010, IDN-011, IDN-012 (nome de exibição; avatar na 02B).

## Regras de negócio

- Login por e-mail e senha (Supabase Auth). A senha tem no mínimo 8 caracteres.
- **Username:** 3 a 20 caracteres; só `a-z`, `0-9` e `_`. É normalizado para minúsculas.
  Único em todo o sistema. Não pode ser alterado nesta fase (suposição conservadora; a spec deixa em aberto).
- **Nome de exibição:** 1 a 40 caracteres. Se vazio no cadastro, usa o username.
- A conta e o perfil nascem juntos: o perfil é criado por uma trigger no banco, nunca pelo cliente.
  Se o username for inválido ou já existir, o cadastro inteiro falha (não existe conta sem perfil).
- Verificação de e-mail (IDN-004): fica ligada no Supabase. O usuário só consegue entrar depois de confirmar.
- Recuperação de senha: link por e-mail leva a `/reset-password`, onde define a nova senha.

## Dados e permissões

Tabela `public.profiles` (`id` = `auth.users.id`, `username`, `display_name`, `avatar_path`, `bio`, timestamps).

| Quem             | Operação        | Permitido                                                                                     |
| ---------------- | --------------- | --------------------------------------------------------------------------------------------- |
| anon (sem login) | qualquer        | Não                                                                                           |
| authenticated    | SELECT          | Somente o próprio perfil (suposição conservadora; a Fase 03 amplia para busca de usuários)    |
| authenticated    | UPDATE          | Somente o próprio perfil e só `display_name`, `avatar_path`, `bio` (nunca `username` ou `id`) |
| authenticated    | INSERT / DELETE | Não (insert só pela trigger; delete só via exclusão da conta)                                 |

## Estados da interface

- Formulários: ocioso, enviando (botão em loading), erro de campo, erro geral, sucesso.
- Sessão: carregando (tela de loading), logado, deslogado.
- Cadastro com sucesso: tela pedindo para confirmar o e-mail.
- Configuração ausente (`.env.local` sem chaves): tela explicando o que falta.

## Critérios de aceite

- Dado um visitante, quando abre `/`, então é levado a `/login`.
- Dado dados válidos, quando se cadastra, então vê o aviso de confirmação de e-mail e o perfil existe no banco.
- Dado username já usado, quando se cadastra, então a conta não é criada e há mensagem clara.
- Dado um usuário logado, quando abre `/login`, então é levado a `/`.
- Dado um usuário logado, quando clica em sair, então volta a `/login` e `/` deixa de abrir.
- Dado o usuário A, quando consulta `profiles`, então não enxerga o perfil do usuário B.
- Dado o usuário A, quando tenta mudar o próprio `username` ou o perfil de B, então o banco recusa.

## Casos de erro e abuso

- Senha errada, e-mail inexistente: mesma mensagem genérica (não revela se a conta existe).
- Muitos pedidos: rate limiting de Auth do Supabase na 02A; limites próprios na Fase 08.
- Trigger com erro derruba o cadastro ("Database error saving new user"): mapeado para mensagem amigável.

## Dependências

Projeto Supabase de desenvolvimento; `@supabase/supabase-js`; migration `20261219000000_identity_profiles.sql`.

## Plano de testes

- Unitário: validações de username, e-mail e senha.
- Componente: formulários (erros, envio, estados) com Supabase simulado.
- Rotas: redirecionamentos com e sem sessão.
- Banco: `supabase/tests/identity_profiles.test.sql` (constraints, trigger, RLS com dois usuários).
- Manual (depende do seu projeto Supabase): cadastro real, e-mail de confirmação, login, recuperação.

## Observabilidade

Sem logs de e-mail ou senha. Erros do Supabase são traduzidos para o usuário; o detalhe técnico não aparece na tela.

## Decisões e dúvidas

- Migrations ficam versionadas em `supabase/migrations/` e, por ora, são aplicadas pelo SQL Editor do painel.
  A adoção da Supabase CLI será registrada em ADR quando formos usar ambiente local/staging.
- Dúvida em aberto: política de alteração de username (spec, seção 22).
