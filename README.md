# Ermis

Plataforma que combina comunicação social, experiência gamer e produtividade.
_Connect. Create. Achieve._

Especificação: docs/specs/ERMIS_MASTER_SPEC.md.
Progresso e decisões: docs/PROGRESS.md.

## Requisitos

- Node.js 22.12+ (o CI usa Node 22)
- Git
- Docker Desktop com backend WSL 2 para executar Supabase localmente

## Windows 11

Siga docs/runbooks/windows-setup.md. O guia cobre Node, Git, VS Code, Docker Desktop, WSL 2, Supabase CLI, banco local e variáveis de ambiente.

## Como rodar

Depois de configurar .env.local com o Supabase local ou um projeto hospedado de desenvolvimento:

```powershell
npm ci
npm run dev
```

Abra http://localhost:5173. Sem variáveis válidas, o app mostra uma tela explicando o que falta.
Configuração do Supabase: docs/runbooks/supabase-setup.md.

## Comandos

| Comando | O que faz |
| --- | --- |
| npm run dev | Servidor de desenvolvimento |
| npm run build | Checa tipos e gera a versão de produção em dist/ |
| npm run lint | Procura problemas no código (oxlint) |
| npm test | Testes de interface e serviços com Supabase falso |
| npm run test:watch | Executa testes continuamente |
| npm run format | Formata o código (Prettier) |
| supabase start | Inicia Supabase local (Docker precisa estar aberto) |
| supabase db reset | Recria somente o banco local e aplica migrations |
| supabase stop | Para serviços locais sem apagar o banco |

## Estado do produto

Identity e Social têm fluxos e telas implementados no código; validação completa contra projeto Supabase hospedado ainda depende de configurar o projeto de desenvolvimento. Communication tem mensagens diretas persistentes, histórico, não lidas e Realtime implementados no código. Spaces ainda é uma estrutura inicial e não deve ser confundida com uma comunidade funcional.
