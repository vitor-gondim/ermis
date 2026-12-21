# Social — Busca, amizades, bloqueios e presença (Fase 03)

## Status
Implementação inicial em revisão; exige execução das migrations e validação manual em um projeto Supabase de desenvolvimento antes de marcar como concluída.

## Problema
O Ermis já possui contas, perfis, avatares e preferências de status, mas os usuários ainda não conseguem se encontrar nem criar relações sociais.

## Objetivo
Permitir que uma pessoa encontre outra pelo username, envie e responda solicitações, mantenha uma lista de amigos, bloqueie usuários e veja a presença básica permitida pelas configurações de privacidade.

## Escopo
- Busca por prefixo de username normalizado.
- Solicitações recebidas e enviadas; aceitar, recusar e cancelar.
- Remover amizade.
- Bloquear e desbloquear; bloquear remove amizade e pedidos pendentes entre o par.
- Lista de amigos com estado online/ausente/ocupado/offline.
- Aplicar preferências `everyone`, `friends`, `nobody` e status `invisible`.
- Leitura de avatar privado apenas pelo dono e por amigos aceitos.
- Interface Social com abas Amigos, Solicitações, Adicionar amigos e Bloqueados; Home exibe resumo real de amigos.

## Fora de escopo
- Mensagens e conversas (Fase 04).
- Grupos, Spaces e convites.
- Presença persistida por heartbeat no banco.
- Atividade de jogos, status personalizado, sugestões de pessoas e favoritos.
- Denúncias e painel de moderação (planejados para Safety & Moderation).
- Rate limiting distribuído avançado (Fase 08); esta fase aplica um limite conservador no banco para pedidos de amizade.

## Regras de negócio
- Username permanece imutável e segue o formato da Identity: 3–20 caracteres, minúsculas, números e underscore.
- A busca exige ao menos 3 caracteres, limita resultados a 20 e retorna somente campos públicos mínimos.
- Não retornar usuários bloqueados em nenhuma direção.
- Um usuário não pode enviar pedido para si mesmo.
- Não criar relação duplicada, mesmo se o segundo pedido for iniciado pelo outro lado.
- Se houver pedido recebido pendente, a UI direciona a pessoa para a aba Solicitações; não cria pedido paralelo.
- Um pedido pode ser reenviado após cancelamento/recusa somente depois de 24 horas.
- Limite inicial: 20 novos pedidos por usuário por hora.
- Bloquear remove a amizade e qualquer pedido pendente/relação existente entre as duas contas.
- Só o destinatário aceita ou recusa; só o remetente cancela; qualquer participante remove uma amizade aceita.
- Status `invisible` não publica presença, mas mantém a autorização de leitura preparada para que a mudança de volta a online/ausente/ocupado seja refletida sem expor atividade enquanto invisível.
- Visibilidade `nobody` impede inscrição de terceiros; o broadcast privado de reautorização atualiza automaticamente clientes ativos quando a preferência muda. Clientes offline aplicam a nova regra ao abrir o app.
- `everyone` permite a presença a usuários sem bloqueio; `friends` somente a amizades aceitas; `nobody` não permite a ninguém.
- Bloqueio em qualquer direção impede a leitura de presença.
- Usuários sem presença ativa são exibidos como offline.

## Dados e permissões
- `public.friendships`: relação única por par, estados pending/accepted/rejected/canceled.
- `public.blocks`: bloqueios direcionais, somente o bloqueador consulta seus próprios registros.
- `public.social_friend_request_events`: eventos mínimos para rate limiting, sem acesso direto do cliente.
- Broadcast privado `social_state_changed` no tópico `ermis-social-updates`, enviado pelo banco com apenas `user_id`; permite reautorizar tópicos sem expor valores de status/visibilidade.
- RLS habilitada nas três tabelas. O cliente tem SELECT limitado para amizades (participantes) e bloqueios (bloqueador); nenhuma escrita direta. Helpers de presença ficam no schema `private`, fora das RPCs públicas.
- Escritas sociais são funções RPC `SECURITY DEFINER`, com `search_path = ''`, execução revogada de anon/public e concedida a authenticated.
- Busca, listas de amigos, pedidos e bloqueios são RPCs que retornam apenas os campos necessários.
- Presença usa um tópico privado por usuário (`ermis-presence:<user_id>`); a policy valida que só o dono publica naquele tópico e que leitores respeitam bloqueios e preferências. O payload não contém ID de usuário confiado pelo cliente. O status online/ausente/ocupado vem do payload publicado pelo próprio dono do tópico. Mudanças de privacidade geram um evento mínimo de reautorização sem revelar os valores das preferências. O app escuta o broadcast privado `social_state_changed` no tópico `ermis-social-updates` e reentra nos tópicos afetados, porque a autorização Realtime é cacheada durante a conexão. O evento contém apenas `user_id`, sem valores de status/visibilidade. A Home e a página Social assinam no máximo 80 tópicos de pessoas por tela para respeitar o limite de canais por conexão (100 por conexão no Supabase; duas vagas ficam reservadas para presença própria e eventos sociais).
- A policy de Storage permite leitura de avatar ao dono e a amigos aceitos; escrita permanece somente na pasta do dono.
- Não há acesso público/anon a dados sociais.

## Estados da interface
- Loading com skeletons.
- Listas vazias com orientação para a próxima ação.
- Erros de conexão/ação em mensagem clara.
- Ações em andamento desabilitam somente o item afetado.
- Busca com debounce de 250 ms, mínimo de 3 caracteres, estado de carregamento e vazio.
- Presença offline como fallback enquanto o Realtime conecta ou se o usuário não compartilha presença.

## Critérios de aceite
- Dado usuário autenticado, quando busca um username válido, então recebe no máximo 20 perfis disponíveis e sem campos privados.
- Dado um par sem bloqueio, quando A envia pedido para B, então B vê uma solicitação recebida.
- Dado B destinatário, quando aceita, então ambos aparecem na lista de amigos.
- Dado B destinatário, quando recusa, então o pedido deixa de aparecer como pendente.
- Dado A remetente, quando cancela, então o pedido deixa de aparecer como pendente.
- Dado uma amizade, quando qualquer participante remove, então deixa de existir.
- Dado um bloqueio em qualquer direção, quando um usuário tenta buscar, solicitar ou ver presença do outro, então a ação é negada/ocultada.
- Dado status invisível, então o usuário não publica presença e os demais o veem offline.
- Dada visibilidade ninguém, então outros usuários não conseguem assinar o tópico de presença.
- Dado visibilidade friends, então somente amigos aceitos veem presença.
- Dado A não autorizado, quando tenta INSERT/UPDATE/DELETE direto nas tabelas sociais, então o banco nega.
- Dado usuário não autenticado, quando chama uma RPC social, então o banco nega.
- Dado duas contas diferentes, então RLS e funções são testadas com identidades distintas.

## Casos de erro e abuso
- Pedido duplicado, pedido já enviado e pedido recebido existente.
- Usuário inexistente ou bloqueado retorna resposta genérica para reduzir enumeração.
- Limite de 20 pedidos/hora e cooldown de 24 horas para reenvio.
- Solicitação já respondida/cancelada não pode ser reutilizada.
- Erros técnicos não são exibidos diretamente ao usuário.
- Canal Realtime privado; falha de autorização não deve abrir fallback público.

## Dependências
- Identity 02A e 02B aplicadas.
- Supabase Realtime com autorização de canais privados.
- Bucket privado `avatars`.

## Plano de testes
- Unitário/componente: abas, busca, loading, vazio, erros e estados de ação.
- Serviço: RPCs e mapeamento de erros.
- Banco: `supabase/tests/social.test.sql`, incluindo dois usuários, RLS, bloqueios e presença.
- Manual no Supabase real: dois usuários, fluxo completo de pedido, remoção, bloqueio, visibilidade e avatares.
- Não considerar a fase concluída antes da validação manual no Supabase de desenvolvimento.

## Observabilidade
Não registrar usernames pesquisados, payloads de presença ou dados pessoais em logs. Ações e erros devem ser acompanhados sem conteúdo sensível.

## Decisões
- Busca por prefixo exato do username, sem busca por nome de exibição, para reduzir exposição e manter comportamento previsível.
- Limite inicial de 20 pedidos/hora e cooldown de 24 horas são escolhas conservadoras; podem ser recalibrados após testes.
- Presença é efêmera e compartilhada somente enquanto a página social/Home mantém a assinatura ativa.
