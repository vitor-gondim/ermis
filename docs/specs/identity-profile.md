# Identity — Perfil, status e configurações (Fase 02B)

## Status

Implemented (verificado em automático; falta o teste manual no Supabase real)

## Problema

O usuário já tem conta (02A), mas não consegue ajustar como aparece para os outros, escolher seu status
nem definir quem poderá ver sua presença.

## Objetivo

Existe uma tela **Configurações** (`/settings`) onde o usuário edita o nome de exibição, define seu avatar,
escolhe o status básico e a visibilidade da presença.

## Fora de escopo

- Banner, bio, links, badges (IDN-013 a IDN-015, P1). A coluna `bio` existe, mas não aparece na interface.
- Mensagem de status personalizada e estados contextuais (IDN-021, IDN-022, P1).
- Presença **real** (quem está conectado agora) e o ponto de status na barra lateral: Fase 03/Realtime.
  Nesta fase o status é só uma **preferência salva**.
- Aplicar a visibilidade da presença a outras pessoas: depende de amizades (Fase 03). Aqui só se grava a escolha.
- Alterar username, e-mail ou senha logado; excluir conta; 2FA; sincronizar tema entre aparelhos.

## Requisitos atendidos

IDN-012 (nome de exibição e avatar), IDN-020 (online, ausente, ocupado, invisível),
IDN-023 (preferência de privacidade armazenada; aplicação na Fase 03). MVP 6.1: "Configurações essenciais de conta e privacidade".

## Regras de negócio

- **Nome de exibição:** 1 a 40 caracteres, obrigatório nesta tela (no cadastro era opcional).
- **Username:** só leitura.
- **Status:** `online` (padrão), `away`, `busy`, `invisible`.
- **Visibilidade da presença:** `everyone`, `friends` (padrão, suposição conservadora), `nobody`.
- **Avatar:** JPEG, PNG ou WebP, até 2 MB, um por usuário. Substituir apaga o anterior. Bucket **privado**; exibição por URL assinada de curta duração.
- Toda conta tem uma linha em `user_settings`, criada junto com a conta (trigger) e, para contas já existentes, por migração de preenchimento.

## Dados e permissões

`public.user_settings` (`user_id`, `presence_status`, `presence_visibility`, timestamps). Enums controlados.

| Quem          | Operação                         | Permitido                                                                     |
| ------------- | -------------------------------- | ----------------------------------------------------------------------------- |
| anon          | qualquer                         | Não                                                                           |
| authenticated | SELECT/UPDATE em `user_settings` | Somente a própria linha; UPDATE só das duas colunas de preferência            |
| authenticated | INSERT/DELETE em `user_settings` | Não (trigger e exclusão da conta)                                             |
| authenticated | UPDATE em `profiles`             | Já definido na 02A: só `display_name`, `avatar_path`, `bio` do próprio perfil |
| authenticated | Storage `avatars`                | Ler, gravar, substituir e apagar **somente** a pasta `<seu user id>/`         |

Storage: bucket `avatars` privado, limite de 2 MB e tipos permitidos configurados no próprio bucket (validação no servidor, não só na interface).

## Estados da interface

Carregando (esqueletos), sucesso ("Salvo"), erro (mensagem em `role="alert"`), salvando (botão em loading),
sem linha de configurações (mensagem de erro clara), arquivo inválido ou grande demais.

## Critérios de aceite

- Dado um usuário logado, quando salva um nome válido, então a Home e a barra mostram o novo nome.
- Dado nome vazio ou com mais de 40 caracteres, então a tela recusa e nada é enviado.
- Dado que escolhe "Ocupado", quando recarrega a página, então "Ocupado" continua selecionado.
- Dado o usuário A, quando tenta ler ou alterar configurações do usuário B, então o banco recusa.
- Dado um valor de status inválido, então o banco recusa.
- Dado um arquivo que não é imagem ou tem mais de 2 MB, então o upload é recusado antes de enviar e também pelo servidor.
- Dado o usuário A, quando tenta gravar na pasta do usuário B no Storage, então o servidor recusa.

## Casos de erro e abuso

- Upload de tipo errado ou muito grande: recusado no cliente e no bucket.
- Caminho do avatar apontando para pasta alheia: recusado pela policy do Storage.
- Rate limiting próprio: Fase 08.

## Dependências

Migrations `20261221000000_identity_user_settings.sql` e `20261221000100_identity_avatars_storage.sql`; spec 02A.

## Plano de testes

- SQL: `supabase/tests/identity_user_settings.test.sql` e `identity_avatars_storage.test.sql` (dois usuários, casos negativos).
- Unitário: validações.
- Componente/fluxo: tela de Configurações com Supabase simulado.
- Manual (Supabase real): checklist no runbook.

## Observabilidade

Sem logs de conteúdo pessoal. Erros traduzidos para o usuário.

## Decisões e dúvidas

- Padrão de visibilidade `friends` e bucket privado com URL assinada: suposições conservadoras (spec seção 22 deixa em aberto).
- Dúvida: presença `invisible` aparece como offline para os outros; confirmar na Fase 03.
