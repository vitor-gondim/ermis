# Guia rápido: como evitar problemas

Regras simples. Se algo der errado, leia aqui primeiro.

## Antes de mexer

1. **Commit antes de trocar arquivos.** Se algo quebrar, você volta: `git status` (veja o que mudou) e `git restore <arquivo>` (desfaz).
2. **Uma coisa por vez.** Terminou um passo, teste, e só então siga.
3. **Ao copiar a pasta do zip, mostre os arquivos ocultos:** `ls -a`. O `.env.example` é oculto e é fácil esquecer.

## Comandos que você mais usa (dentro de `~/Documentos/ermis`)

| Quero                                                | Comando                                     |
| ---------------------------------------------------- | ------------------------------------------- |
| Instalar dependências (depois de receber pasta nova) | `npm install`                               |
| Rodar o app                                          | `npm run dev` e abrir http://localhost:5173 |
| Parar o app                                          | `Ctrl + C`                                  |
| Conferir se está tudo certo                          | `npx tsc -b && npm run lint && npm test`    |

## Os erros mais comuns

- **"Falta configurar o Supabase"**: falta o `.env.local` (ou você não reiniciou). Crie o arquivo, salve, pare o app (`Ctrl + C`) e rode `npm run dev` de novo. O Vite só lê o `.env.local` ao iniciar.
- **Tela em branco ou erro estranho depois de trocar a pasta**: rode `npm install` e reinicie.
- **"Port 5173 is in use" ou Vite não inicia**: já tem outro `npm run dev` aberto. Feche-o (`Ctrl + C` no outro terminal).
- **Tabela não existe / erro de permissão no app**: falta rodar uma migration no Supabase (SQL Editor). Rode na ordem dos nomes (a data vem primeiro) e uma de cada vez.
- **Mudei o tema e voltou**: o tema fica salvo no navegador. Limpar dados do site apaga a escolha.

## Segurança (as únicas regras que não podem falhar)

1. **Só a chave `publishable` (`sb_publishable_...`) vai no `.env.local`.** Ela é feita para ser pública.
2. **Nunca use nem me envie a chave `secret` / `service_role`.** Ela dá acesso total ao banco. Se vazar, gere outra no painel.
3. **Nunca faça commit do `.env.local`.** Ele já está no `.gitignore`. Confira com `git status`: ele não deve aparecer.
4. Senha do banco e senhas em geral: só no seu gerenciador de senhas, nunca no código.

## Quando pedir ajuda

Copie a mensagem de erro **inteira** (do terminal ou do navegador: F12 > Console) e diga o que você estava fazendo. Isso resolve a maioria dos casos em uma resposta.
