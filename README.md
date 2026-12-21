# Ermis

Plataforma que combina comunicação social, experiência gamer e produtividade.
_Connect. Create. Achieve._

Especificação completa: `docs/ERMIS_MASTER_SPEC.md`. Progresso e decisões: `docs/PROGRESS.md`.

## Requisitos

- Node.js 22.12+ ou 24 LTS (o Vite exige 20.19+ ou 22.12+)
- Git

## Como rodar

```bash
npm install
cp .env.example .env.local   # preencha com as chaves do seu Supabase (veja o runbook)
npm run dev                  # abre em http://localhost:5173
```

Sem o `.env.local`, o app mostra uma tela explicando o que falta.
Configuração do Supabase: `docs/runbooks/supabase-setup.md`.

## Comandos

| Comando              | O que faz                                          |
| -------------------- | -------------------------------------------------- |
| `npm run dev`        | Servidor de desenvolvimento                        |
| `npm run build`      | Checa tipos e gera a versão de produção em `dist/` |
| `npm run lint`       | Procura problemas no código (oxlint)               |
| `npm test`           | Roda os testes uma vez                             |
| `npm run test:watch` | Roda os testes e reexecuta ao salvar               |
| `npm run format`     | Formata o código (Prettier)                        |

Em desenvolvimento, a vitrine do design system fica em `/design-system`.

## Estado

Fase 01 (Fundação) concluída. Fase 02A (Identity: cadastro, login, recuperação de senha, perfil base)
Fase 02B (Configurações: nome, foto, status, privacidade) também implementada e testada em automático;
falta validar contra um Supabase real. Problemas comuns: `docs/GUIA_RAPIDO.md`.
Amigos e Spaces na tela ainda são dados fictícios.
