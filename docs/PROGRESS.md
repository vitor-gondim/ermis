# Ermis — Registro de progresso

Atualize este arquivo ao fim de cada etapa. Ele serve para retomar o trabalho em outra conversa ou com outra IA.
Fonte de verdade do produto: `docs/specs/ERMIS_MASTER_SPEC.md`.

## Estado atual

**Fase 01 (Fundação): concluída, verificada e já no GitHub.**

**Fase 02A (Identity: conta, login, perfil base): código pronto e verificado em automático. Falta o teste manual contra um Supabase real** (passo a passo em `docs/runbooks/supabase-setup.md`).

**Fase 02B (editar perfil, avatar, status, user_settings): código pronto e verificado em automático.** Falta rodar as 2 migrations novas no Supabase e testar (runbook, seção 2.1 e checklist da 02B). Tema escuro agora é o padrão (chave `ermis-theme-v2`, por isso quem tinha escolhido claro volta ao escuro uma vez) e houve um leve polimento visual.

Verificado em 2026-12-19 (Node 22.23.5, ambiente de construção):

- `npx tsc -b`, `npm run lint` e `npm run build`: sem erros nem avisos.
- `npm test` (02B): 9 arquivos, 62 testes passando; sabotar a limpeza de foto órfã faz 1 teste falhar. SQL da 02B (`identity_user_settings`, `identity_avatars_storage`) passou num Postgres 16 local; afrouxar a policy do Storage de propósito fez o teste falhar.
- `npm test` (02A): 8 arquivos, 46 testes passando (Supabase simulado, sem internet).
- Teste de mutação: com a proteção de rota desligada de propósito, 3 testes falham; restaurado, passam.
- Banco: migration aplicada e `supabase/tests/identity_profiles.test.sql` executado num Postgres 16 local (com stub do schema `auth`). Passou. Abrir um furo de propósito (permitir UPDATE de `username`) fez o teste falhar.
- Interface conferida em screenshots: login, cadastro (tema claro), login no celular e tela "falta configurar".
- Bundle de produção: sem valores secretos (as palavras "secret"/"service_role" que aparecem vêm da biblioteca `supabase-js` e do nosso aviso na tela de configuração).

**NÃO verificado:** nenhum fluxo contra um projeto Supabase real (cadastro, e-mail de confirmação, recuperação de senha, RLS no Supabase), Safari/Firefox, leitor de tela, PC modesto.

## Decisões técnicas

| Decisão                                                                                                                                                       | Motivo                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| React 19 + TypeScript + Vite (template `react-ts`)                                                                                                            | Spec 7.2/7.3.                                                                                         |
| Tailwind v4 com `@tailwindcss/vite`; tokens em `src/styles/tokens.css`                                                                                        | Sem `tailwind.config.js`. Tema muda só variáveis CSS.                                                 |
| Lint com **oxlint** (padrão do template)                                                                                                                      | Não trocamos por ESLint sem necessidade.                                                              |
| Tema em `localStorage` (`ermis-theme`), aplicado por script no `index.html`                                                                                   | Evita "flash" de tema errado.                                                                         |
| `react-router` declarativo + páginas com `lazy()`                                                                                                             | Code splitting por rota (spec 12.1).                                                                  |
| Navegação só Home, Messages, Spaces                                                                                                                           | Focus é P1 e Discover está em aberto (spec 22).                                                       |
| `/design-system` só em desenvolvimento                                                                                                                        | Vitrine de componentes.                                                                               |
| Supabase via `@supabase/supabase-js`; chave **publishable** em `VITE_SUPABASE_PUBLISHABLE_KEY`                                                                | Chave pública por desenho. Secret/service_role nunca no frontend (spec 10.2).                         |
| Sem `.env.local` o app mostra `ConfigMissingPage` em vez de quebrar                                                                                           | Erro claro para quem desenvolve.                                                                      |
| Perfil criado por **trigger** `handle_new_user` no banco, com `username` e `display_name` vindos de `options.data` do signUp                                  | Conta e perfil nascem juntos; username inválido/repetido derruba o cadastro inteiro (sem conta órfã). |
| `profiles`: username guardado normalizado (`^[a-z0-9_]{3,20}$`), único; **cliente só pode atualizar** `display_name`, `avatar_path`, `bio` (GRANT por coluna) | `username` e `id` imutáveis pelo cliente.                                                             |
| RLS: usuário lê/edita **somente o próprio** perfil                                                                                                            | Suposição conservadora. A Fase 03 (busca de usuários) vai precisar ampliar a leitura.                 |
| Funções `handle_new_user` e `set_updated_at` com `EXECUTE` revogado de `anon/authenticated`, `security definer` + `search_path = ''`                          | Funções em `public` ficam expostas na API; estas só devem rodar via trigger.                          |
| Username não pode ser alterado nesta fase                                                                                                                     | Suposição conservadora (spec 22 deixa em aberto).                                                     |
| Mensagens de erro de Auth traduzidas em `translateAuthError`; nunca revelam se um e-mail existe                                                               | Evita enumeração de contas e texto técnico na tela.                                                   |
| `AuthProvider` deriva `profile`/`profileLoading` na renderização; `onAuthStateChange` síncrono                                                                | Evita setState em efeito e o aviso de deadlock da doc do Supabase.                                    |
| Guardas: `RequireAuth` (área logada) e `GuestOnly` (login/cadastro/esqueci). `/reset-password` fica fora dos dois                                             | A própria página decide se há sessão de recuperação.                                                  |
| Guardas são só UX. A proteção real é RLS                                                                                                                      | Spec 10.1 / SPA-015.                                                                                  |
| Testes usam Supabase falso (`src/test/fakeSupabase.ts`)                                                                                                       | Sem internet, rápidos e determinísticos.                                                              |
| Migrations versionadas em `supabase/migrations/`, aplicadas por enquanto pelo SQL Editor                                                                      | Supabase CLI será adotada com ADR quando houver staging.                                              |

## Arquivos da Fase 02A

- `docs/specs/identity-auth.md` — spec (status Draft; passa a Implemented após o teste manual).
- `docs/runbooks/supabase-setup.md` — configurar o Supabase e checklist manual.
- `supabase/migrations/20261219000000_identity_profiles.sql` — tabela, RLS, triggers.
- `supabase/tests/identity_profiles.test.sql` e `local_stub.sql` — testes do banco (stub só para Postgres local).
- `.env.example` — variáveis públicas.
- `src/services/supabase/client.ts` — cliente e `isSupabaseConfigured`.
- `src/modules/identity/` — `validation.ts`, `services/` (auth, profile), `hooks/` (AuthProvider, authContext), `components/` (Login, SignUp, ForgotPassword, ResetPassword, AuthLayout, FormMessage), `types/`, `index.ts` (API pública do módulo).
- `src/app/routes/RequireAuth.tsx`, `GuestOnly.tsx`; `src/app/pages/ConfigMissingPage.tsx`.
- Alterados: `src/app/App.tsx`, `src/main.tsx`, `GlobalNav.tsx` (usuário real + botão Sair), `HomePage.tsx` (saudação real), `mockData.ts` (removido `mockMe`).
- Testes: `validation.test.ts`, `authService.test.ts`, `src/app/auth.flow.test.tsx`, `src/app/App.test.tsx`; apoio em `src/test/`.

## Pendências e limitações conhecidas

- **Teste manual real** (checklist no runbook) antes de considerar a 02A fechada.
- 02B: o status é só uma preferência salva; presença real e aplicação da privacidade (IDN-023) chegam na Fase 3/Realtime.
- 02B: bio fica fora da UI de propósito (IDN-013 é P1). Username e e-mail não são editáveis ainda.
- 02B: o bucket `avatars` é privado e só o dono lê. Para ver a foto de OUTRAS pessoas (amigos, membros), a Fase 3 precisa de uma policy/URL assinada por função segura.
- Falha ao sair (`signOut`) é ignorada na interface. O Supabase limpa a sessão local mesmo assim; revisar se isso incomodar.
- Tipos do banco escritos à mão (`profile.types.ts`). Gerar tipos automaticamente quando houver mais tabelas.
- Bundle principal subiu para ~516 kB (~151 kB gzip) porque `supabase-js` entra no carregamento inicial (necessário para ler a sessão). Reavaliar com medição antes de otimizar.
- Botão primário no tema claro tem borda pouco contrastante com o cartão (o texto passa de 4,5:1). Ajustar no Design System se incomodar.
- E-mail embutido do Supabase tem limite baixo de envios; para beta usar SMTP próprio (Resend, spec 7.6).
- Sem rate limiting próprio ainda (só o do Supabase Auth). Previsto na Fase 08.
- GitHub Actions: workflow `.github/workflows/ci.yml` adicionado na Fase 03 para typecheck, lint, testes e build em push/PR.
- Logotipo provisório; cores não definidas pela spec são nossas.
- Em telas < 768px a sidebar contextual fica oculta (sem gaveta); painel de detalhes só a partir de 1024px.

## Pendências de arquitetura para fases futuras

- `messages.channel_id` só pode existir após `channels` (Fase 5): na Fase 4 criar `messages` só com `conversation_id` e adicionar `channel_id` + CHECK de destino único por migration na Fase 5.
- Fase 3 vai precisar de leitura limitada de perfis de outros usuários (busca por username) sem expor `bio`/campos privados. Decidir entre view, função segura ou policy por coluna (IDN-016).
- Decidir quando fazer o spike de LiveKit (proposta: depois da Fase 3).

## Guia de problemas comuns

Veja `docs/GUIA_RAPIDO.md`.




## Fase 03 — Social (implementação inicial em revisão)

Entregue no código:
- Busca de usuários por prefixo de username (mínimo 3 caracteres, máximo 20 resultados, campos públicos mínimos).
- Solicitações recebidas/enviadas: enviar, aceitar, recusar e cancelar.
- Remover amizade; bloquear/desbloquear. Bloquear remove relação e solicitações pendentes do par.
- Lista de amigos real na Home e página Social com abas Amigos, Solicitações, Adicionar amigos e Bloqueados.
- Presença temporária no canal privado `ermis-presence`, respeitando bloqueios, `presence_visibility` e status `invisible`.
- Avatares privados acessíveis pelo dono e por amigos aceitos.
- Migration `20261221000200_social.sql`, spec `docs/specs/social.md`, runbook atualizado e testes SQL locais.

**Ainda pendente antes de considerar a Fase 03 concluída:**
- Aplicar a migration Social no Supabase de desenvolvimento, depois das migrations 02A/02B.
- Executar `supabase/tests/social.test.sql` num Postgres local preparado com os stubs e migrations na ordem documentada.
- Executar `npx tsc -b`, `npm run lint`, `npm test` e `npm run build` num checkout local.
- Validar manualmente com duas contas reais: pedidos, aceite/recusa, remoção, bloqueio, avatares e as quatro combinações de privacidade/presença.
- Confirmar a autorização de canais privados no painel Supabase Realtime.

Nenhum teste desta fase foi executado neste ambiente. A atualização do GitHub será feita após revisão do diff e checks disponíveis.


## Fase 03 — Social (implementação inicial em revisão)

Entregue no código:
- Busca por prefixo de username (mínimo 3 caracteres, até 20 resultados e campos públicos mínimos).
- Solicitações recebidas/enviadas: enviar, aceitar, recusar e cancelar.
- Remover amizade; bloquear/desbloquear. Bloquear remove amizade e pedidos pendentes entre o par.
- Lista real de amigos na Home e página Social com abas Amigos, Solicitações, Adicionar amigos e Bloqueados.
- Presença efêmera em tópicos privados individuais do Supabase Realtime, com status online/ausente/ocupado e controles de privacidade.
- Cada usuário publica somente no próprio tópico; helpers ficam no schema `private`; o app refaz a autorização após alterações de amizade, bloqueio ou preferências. A tela mantém até 80 tópicos de presença simultâneos.
- Avatares privados acessíveis pelo dono e por amigos aceitos.
- Migration `20261221000200_social.sql`, spec `docs/specs/social.md`, runbook e testes SQL locais; broadcast privado de reautorização de presença sem expor valores de privacidade.

**Ainda pendente antes de considerar a Fase 03 concluída:**
- Aplicar a migration Social no Supabase de desenvolvimento, depois das migrations 02A/02B.
- Desativar **Allow public access to channels** em Realtime Settings para exigir canais privados.
- Executar `supabase/tests/social.test.sql` num Postgres local preparado com stubs e migrations na ordem documentada.
- Executar `npx tsc -b`, `npm run lint`, `npm test` e `npm run build` num checkout local.
- Validar manualmente com duas contas: pedidos, aceite/recusa, remoção, bloqueio, avatares e as opções de privacidade/presença.

Nenhum teste desta fase foi executado neste ambiente. Não marcar a fase como concluída antes da validação manual no Supabase de desenvolvimento.


## Fase 04 — Communication (primeiro corte de mensagens diretas)

Entregue no código:
- A tela Messages deixou de ser placeholder e agora lista conversas diretas.
- Abrir ou reutilizar conversa com um amigo (uma conversa por par).
- Enviar mensagens de texto persistentes (limite de 4.000 caracteres).
- Histórico de 50 mensagens e paginação por cursor.
- Contagem de mensagens não lidas e marcação de leitura.
- Assinatura Supabase Postgres Changes na conversa aberta.
- Migration 20261231000000_communication_direct_messages.sql cria conversations, conversation_participants, messages, RPCs e RLS.
- Spec docs/specs/communication.md e runbook atualizados.

**Ainda pendente antes de considerar a Fase 04 concluída:**
- Aplicar a migration 04 após Identity 02A/02B e Social 03 no Supabase de desenvolvimento.
- Confirmar que public.messages está na publicação supabase_realtime.
- Desativar Allow public access to channels no Realtime Settings.
- Executar typecheck, lint, testes e build no CI deste commit.
- Testar com duas contas reais envio/recebimento sem reload, histórico após reload e isolamento de uma terceira conta.
- Confirmar revogação de acesso após remover amizade ou bloquear.

**Não verificado neste commit:** migration hospedada, RLS no projeto real e Realtime com duas contas reais. O teste de interface usa Supabase falso e não substitui a validação manual.


## Atualização técnica — inbox Realtime e testes de banco

- A assinatura de mensagens usa um único canal privado por usuário (ermis-inbox:<user_id>); a RLS de public.messages continua filtrando os eventos por conversa.
- A lista e os contadores de não lidas atualizam quando chega mensagem em qualquer conversa, não somente na conversa aberta.
- Adicionado supabase/tests/communication.test.sql com testes SQL de deduplicação, envio, histórico, não lidas, isolamento, bloqueio e permissões.
- O CI passou a iniciar PostgreSQL 16 descartável, aplicar os stubs e migrations e executar testes SQL de Identity, Social e Communication, além de typecheck, lint, testes de interface e build.
- Adicionado docs/runbooks/windows-setup.md para configurar Node, Git, VS Code, Docker Desktop/WSL 2, Supabase CLI e ambiente local no Windows.
- A organização Supabase conectada como ermis não retornou projetos nesta sessão. Não aplicar migrations hospedadas até identificar o projeto de desenvolvimento correto.
- CI com PostgreSQL 16 genérico não substitui a homologação no Supabase hospedado com duas contas reais.
