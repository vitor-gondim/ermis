# Communication — mensagens diretas (Fase 04)

## Status
Primeiro corte implementado no código. A migration e o fluxo com duas contas reais ainda precisam ser validados no Supabase de desenvolvimento.

## Escopo
- Uma conversa direta por par de amigos.
- Lista de conversas, último conteúdo e contagem de não lidas.
- Histórico inicial de até 50 mensagens com paginação por cursor.
- Envio de texto com limite de 4.000 caracteres.
- Mensagens persistidas no PostgreSQL.
- Atualização em tempo real da caixa de entrada por um canal privado por usuário (ermis-inbox:<user_id>).
- A RLS de public.messages filtra os eventos por conversa autorizada; o canal inbox não concede acesso amplo às mensagens.
- Estado de leitura por participante.
- RLS limita leitura a participantes atuais, desde que ainda sejam amigos e não exista bloqueio.
- Operações de escrita via RPCs SECURITY DEFINER; sem escrita direta do cliente.

## Fora deste corte
Conversas em grupo, anexos, edição/exclusão, reações, digitação, pesquisa, threads, notificações push e Saved Messages.

## Modelo
- public.conversations: relação única por par.
- public.conversation_participants: membros e último instante lido.
- public.messages: mensagem, autor e timestamp.
- private.can_access_direct_conversation(uuid): autorização de RLS e RPC.

## Segurança e limitações
Tabelas com RLS. As funções de escrita usam search_path vazio e só são executáveis por authenticated. A inscrição Realtime usa um canal privado próprio de cada usuário. A policy do canal permite entrar somente no próprio tópico; a RLS de public.messages filtra os eventos por conversa autorizada. O cache de autorização Realtime dura durante a conexão, portanto a revogação de acesso deve ser validada também após reconexão; o hook revalida ao receber social_state_changed.

## Dependências
Identity 02A/02B e Social 03 aplicadas antes da migration Communication 04. Desativar Allow public access to channels no Realtime Settings.

## Aceite manual
1. A e B cadastrados e amigos.
2. A inicia conversa com B.
3. A manda mensagem; B recebe sem reload.
4. B responde; A recebe sem reload.
5. Reload preserva conversa e histórico.
6. Reabrir não duplica o par.
7. Uma terceira conta C não lê a conversa.
8. Bloqueio ou remoção da amizade nega novas consultas ao histórico.


## Testes de banco

supabase/tests/communication.test.sql cobre deduplicação, envio/consulta, não lidas, leitura, escrita direta negada, isolamento de terceira conta, tópico inbox individual, bloqueio e RPCs anon negadas.
O CI aplica os stubs local_stub*.sql em PostgreSQL 16 descartável e executa Identity, Social e Communication. Esses stubs são exclusivos do CI genérico e não devem ser rodados no Supabase local/hospedado.
