# Ermis — Registro de progresso

Fonte de verdade: docs/specs/ERMIS_MASTER_SPEC.md.

## Estado atual
- Fase 01: fundação concluída.
- Fase 02A/02B: Identity implementada; validação manual no Supabase real pendente.
- Fase 03: Social implementado no código; migration e validação com duas contas reais pendentes.
- Fase 04: primeiro corte de mensagens diretas implementado no código: lista, iniciar conversa com amigo, histórico, envio, paginação por cursor, estado de leitura e assinatura Realtime.

## CI anterior
Commit 919dc3cf2ea73f85f03a464d37ab7b78bd875cc7 passou typecheck, lint, testes e build. Era CI de outro commit e utilizava Supabase falso.

## Pendências obrigatórias
1. Confirmar o projeto Supabase de desenvolvimento (não produção).
2. Aplicar as migrations Identity, Social e Communication nesta ordem.
3. Desativar Allow public access to channels.
4. Executar testes SQL locais e validar RLS/RPC.
5. Testar duas contas reais e uma terceira para isolamento.
6. Rodar CI deste commit. Não considerar produção/validação real antes dos testes manuais.

## Fora do primeiro corte de Communication
Grupos, anexos, edição/exclusão, reações, digitação, pesquisa, notificações e Saved Messages.
