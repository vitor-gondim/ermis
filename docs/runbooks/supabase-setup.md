# Supabase — setup e migrations (Fases 02–04)

Use um projeto dedicado a desenvolvimento. Não aplique migrations em produção sem revisão e backup.

## Aplicar migrations
No Supabase Dashboard > SQL Editor > New query, cole e execute cada arquivo, um por vez, nesta ordem:
1. supabase/migrations/20261219000000_identity_profiles.sql
2. supabase/migrations/20261221000000_identity_user_settings.sql
3. supabase/migrations/20261221000100_identity_avatars_storage.sql
4. supabase/migrations/20261221000200_social.sql
5. supabase/migrations/20261231000000_communication_direct_messages.sql

Se qualquer etapa der erro, pare e revise antes de executar a próxima.

## Realtime
Em Realtime Settings, desative Allow public access to channels. A migration Social já depende dessa configuração para seus tópicos privados. A tabela public.messages é adicionada à publicação supabase_realtime pela migration Communication.

## Validar Communication
- Confirme conversations, conversation_participants e messages com RLS habilitada.
- Confirme public.messages na publicação supabase_realtime.
- Com duas contas amigas, envie mensagens nos dois sentidos e confirme recebimento sem recarregar.
- Recarregue as páginas e confirme a persistência do histórico.
- Use uma terceira conta para confirmar que não consegue acessar o histórico.
- Bloqueie ou remova a amizade e confirme que novas consultas passam a ser negadas.

## Configuração do cliente
Preencha .env.local com VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY. Nunca use secret/service_role no frontend.

Não rode supabase/tests/local_stub.sql, local_stub_storage.sql ou arquivos *.test.sql no banco hospedado. CI com Supabase falso não comprova Auth, RLS, Storage ou Realtime reais.
