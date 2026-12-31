# Configurar o Ermis no Windows 11

Este guia prepara o computador Windows para desenvolver o Ermis. Os comandos abaixo usam **PowerShell**, não o terminal do Fedora.

## 1. Instalar as ferramentas

Instale nesta ordem:

1. **Node.js 22.24.0 LTS (Windows x64 MSI)** — [download oficial](https://nodejs.org/dist/v22.24.0/node-v22.24.0-x64.msi). Use esta linha porque o CI do repositório já valida com Node 22.
2. **Git for Windows** — [download oficial](https://git-scm.com/download/win).
3. **Visual Studio Code** — [download oficial](https://code.visualstudio.com/Download).
4. **Docker Desktop** — [download oficial para Windows](https://docs.docker.com/desktop/setup/install/windows-install/). O Supabase local precisa de um runtime de containers. No instalador, mantenha o backend WSL 2.

Depois de instalar Node e Git, feche e abra o PowerShell novamente. Confira:

\`\`\`powershell
node --version
npm --version
git --version
\`\`\`

Esperado: Node \`v22.24.0\`, npm instalado e Git respondendo com uma versão.

## 2. Preparar WSL 2 e Docker

O Docker Desktop usa WSL 2 como backend recomendado no Windows. Abra **PowerShell como Administrador** e execute:

\`\`\`powershell
wsl --install
wsl --update
wsl --version
\`\`\`

Reinicie o Windows se ele solicitar. Abra o Docker Desktop, aceite os termos e espere aparecer **Engine running**. Em Settings > General, confirme **Use the WSL 2 based engine**.

Confira no PowerShell:

\`\`\`powershell
docker --version
docker compose version
\`\`\`

Não é necessário migrar o repositório para o Linux/Ubuntu. Você pode manter o código em \`C:\\Dev\\ermis\` e trabalhar pelo Windows. O WSL 2 fica como motor do Docker.

## 3. Baixar o repositório

No PowerShell:

\`\`\`powershell
New-Item -ItemType Directory -Force C:\\Dev
Set-Location C:\\Dev
git clone https://github.com/vitor-gondim/ermis.git
Set-Location .\\ermis
code .
\`\`\`

O VS Code abre a pasta do projeto. Quando perguntar sobre confiança na pasta, confirme que é o repositório Ermis que você acabou de clonar.

## 4. Instalar dependências e abrir o app

No terminal integrado do VS Code (Terminal > New Terminal), confirme que a pasta atual termina em \`\\ermis\` e execute:

\`\`\`powershell
npm ci
Copy-Item .env.example .env.local
\`\`\`

O \`.env.local\` ainda tem valores de exemplo. Não coloque nenhuma chave secreta ali.

Para abrir o frontend sem conectar ao backend, o app mostrará a página de configuração ausente/ inválida. Para usar o Ermis, você precisa escolher **um** backend:

- **Supabase local:** recomendado para desenvolver e testar migrations sem tocar em um banco hospedado.
- **Supabase hospedado de desenvolvimento:** usa URL e publishable key de um projeto cloud separado de produção.

## 5. Supabase local (recomendado para desenvolvimento)

Instale o Supabase CLI pelo Scoop, conforme a [documentação oficial do Supabase para Windows](https://supabase.com/docs/guides/local-development/cli/getting-started) e o [site oficial do Scoop](https://scoop.sh/):

\`\`\`powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
irm get.scoop.sh | iex
scoop bucket add supabase https://github.com/supabase/scoop-bucket.git
scoop install supabase
supabase --version

# Inicialize a configuração local do Supabase na raiz do projeto.
supabase init
\`\`\`

Com o Docker Desktop aberto e o terminal na raiz \`C:\\Dev\\ermis\`:

\`\`\`powershell
supabase start
supabase db reset
supabase status
\`\`\`

Atenção: \`supabase db reset\` apaga e recria **o banco local** e aplica as migrations do repositório em ordem. Não use este comando como se fosse um reset do projeto hospedado. Os containers e os dados locais ficam no seu PC.

No resultado de \`supabase status\`, copie a **API URL** e a chave **anon** local (a chave local antiga é compatível com o cliente Supabase). Coloque estes valores no \`.env.local\`:

\`\`\`dotenv
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_PUBLISHABLE_KEY=COLE_A_CHAVE_PUBLICA_LOCAL_AQUI
\`\`\`

Salve o arquivo. Reinicie o servidor Vite sempre que mudar variáveis de ambiente.

\`\`\`powershell
npm run dev
\`\`\`

Abra \`http://localhost:5173\`. O Supabase Studio local normalmente fica em \`http://localhost:54323\`; confira a URL exata impressa pelo CLI.

## 6. Supabase hospedado de desenvolvimento

Use somente um projeto separado para desenvolvimento. No Dashboard do Supabase, abra o projeto e clique em **Connect**. Copie a Project URL e a **publishable key**. Preencha:

\`\`\`dotenv
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_COLE_A_CHAVE
\`\`\`

Nunca use \`secret\` ou \`service_role\` numa variável \`VITE_\`: tudo que começa com \`VITE_\` pode ser enviado ao navegador.

No Dashboard > Authentication > URL Configuration, configure:

- Site URL: \`http://localhost:5173\`
- Redirect URLs: \`http://localhost:5173/**\`

Mantenha confirmação de e-mail habilitada se essa for a política do ambiente. Para homologar de verdade, crie duas contas com endereços de e-mail que você controla.

**Não aplique migrations manualmente em produção.** Primeiro identifique o projeto de desenvolvimento, confira o histórico de migrations e aplique somente o que estiver faltando.

## 7. Comandos do dia a dia

Na pasta \`C:\\Dev\\ermis\`:

\`\`\`powershell
npm run dev       # inicia o app
npm test          # testes de interface e serviços com Supabase falso
npm run lint      # análise estática
npm run build     # typecheck + build de produção
supabase status   # URLs e estado do Supabase local
supabase stop     # para os containers locais sem apagar o banco
\`\`\`

O CI do GitHub também executa os testes SQL de Identity, Social e Communication em PostgreSQL 16 com stubs controlados. Esses testes são diferentes de uma homologação no Supabase hospedado.

## 8. Segurança e recuperação

- Não envie senhas, database password, secret key ou service_role pelo chat.
- Não versione \`.env.local\`. Ele já é ignorado pelo Git.
- Para alternar entre cloud e local, altere somente \`.env.local\`.
- Se o Docker não iniciar, abra Docker Desktop primeiro e confira \`wsl --status\` e \`wsl --version\`.
- Se o Vite disser que a porta está ocupada, encerre o terminal antigo com \`Ctrl+C\` antes de rodar \`npm run dev\` novamente.
