# Ermis — Registro de progresso

Atualize este arquivo ao fim de cada etapa. Ele serve para retomar o trabalho em outra conversa ou com outra IA.
Fonte de verdade do produto: `docs/ERMIS_MASTER_SPEC.md` (copie o arquivo para esta pasta).

## Estado atual

**Fase 01 (Fundação): concluída e verificada.**

Verificado em 2026-12-18 (Node 22.23.5 no ambiente de construção):

- `npm run build` passou.
- `npm run lint` passou, sem avisos.
- `npm test` passou: 5 arquivos, 14 testes.
- Interface conferida visualmente em dark, light e largura de celular (screenshots).

Ainda NÃO verificado: execução na sua máquina, GitHub, Safari/Firefox, leitores de tela, desempenho em PC modesto.

## Decisões técnicas

| Decisão                                                                           | Motivo                                                                               |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| React 19 + TypeScript + Vite (template `react-ts`)                                | Spec 7.2/7.3. Versões vêm do template oficial atual.                                 |
| Tailwind v4 com plugin `@tailwindcss/vite`                                        | Sem `tailwind.config.js` nem PostCSS. Tokens ficam em CSS (`src/styles/tokens.css`). |
| Lint com **oxlint** (vem no template atual)                                       | Mantido o padrão do template; não trocamos por ESLint sem necessidade.               |
| Tokens semânticos + `[data-theme]` no `<html>`                                    | Troca de tema só muda variáveis CSS; componentes não mudam.                          |
| Tema salvo em `localStorage` (`ermis-theme`), aplicado por script no `index.html` | Evita "flash" do tema errado ao abrir.                                               |
| Fonte Inter local (`@fontsource-variable/inter`)                                  | Sem requisição externa; spec 2.3 permite Inter.                                      |
| `react-router` (declarativo: `<Routes>`) + páginas com `lazy()`                   | Code splitting por rota (spec 12.1).                                                 |
| Navegação: só Home, Messages, Spaces                                              | Focus é P1 e Discover está em aberto na spec (seção 22).                             |
| Página `/design-system` só em desenvolvimento                                     | Vitrine de componentes; não vai para produção.                                       |
| Sem alias de import (`@/`)                                                        | Estrutura ainda rasa; reavaliar se os caminhos relativos ficarem longos.             |

## Arquivos principais

- `vite.config.ts` — plugins React e Tailwind; config do Vitest.
- `index.html` — idioma pt-BR, script de tema.
- `src/main.tsx` — entrada: fonte, providers, router.
- `src/index.css`, `src/styles/tokens.css` — Tailwind e tokens (cores, raio, movimento).
- `src/utils/cn.ts` — junta classes.
- `src/components/ui/` — Button, IconButton, Avatar, Input, Badge, Skeleton.
- `src/components/shared/` — EmptyState, LogoMark (provisório).
- `src/components/navigation/` — GlobalNav, ContextSidebar.
- `src/app/layouts/AppShell.tsx` — as quatro áreas da spec 2.5.
- `src/app/pages/` — Home, Messages, Spaces, NotFound, DesignSystem (dev).
- `src/app/mocks/mockData.ts` — **dados fictícios**, a remover nas fases seguintes.
- `src/app/providers/ThemeProvider.tsx` — tema claro/escuro.

## Pendências e limitações conhecidas

- Valores provisórios de cor (bordas e texto do tema claro, success/warning/danger, offline): definidos por nós, não pela spec. Contraste de texto medido em ≥ 4.5:1.
- Em telas pequenas (< 768px) a sidebar contextual fica oculta e ainda não há gaveta para abri-la.
- O painel de detalhes só aparece a partir de 1024px.
- O logotipo é provisório. Spec 2.4 pede revisão visual e checagem de marca/domínio.
- Sem Radix/shadcn ainda: entram quando houver diálogos, menus ou tooltips.
- Sem CI (GitHub Actions) ainda. Spec 7.6 sugere adicionar assim que houver testes (já há).

## Pendências de arquitetura para fases futuras

- `messages.channel_id` só pode existir após a tabela `channels` (Fase 5). Na Fase 4, criar `messages` apenas com `conversation_id` e adicionar `channel_id` + CHECK de destino único por migration na Fase 5.
- Decidir quando fazer o spike de LiveKit (proposta: depois da Fase 3).

## Próxima fase

Fase 02 — Identity: criar projeto Supabase de desenvolvimento, `.env.example`, Auth (e-mail e senha), tabela `profiles` com RLS, rotas protegidas. Criar antes `docs/specs/identity-profile.md` (template na seção 20.2 da spec).
