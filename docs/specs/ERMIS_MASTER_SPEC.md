Ermis
# ERMIS — Master Product & Engineering Specification

**Documento:** ERMIS Master Specification
**Versão:** 0.1.0
**Data de referência:** 18 de dezembro de 2026
**Status:** visão consolidada e baseline inicial para planejamento e desenvolvimento
**Idioma principal:** português (Brasil)
**Nome do produto:** Ermis
**Tagline conceitual:** *Connect. Create. Achieve.*

> **Objetivo deste documento**
> Este arquivo é a fonte de verdade inicial do Ermis. Ele deve ser entregue às IAs, desenvolvedores e colaboradores envolvidos no projeto para explicar o que estamos construindo, por que estamos construindo, como o produto deve funcionar e quais decisões técnicas orientam sua implementação. O documento foi escrito para apoiar **Spec-Driven Development (SDD)**: primeiro especificamos comportamento, regras, dados e critérios de aceite; depois planejamos e implementamos em etapas verificáveis.
>
> **Importante:** este documento define a visão e o baseline arquitetural, mas não significa que todas as funcionalidades devam ser construídas de uma vez. Requisitos marcados como futuros, propostas técnicas e metas provisórias devem ser validados antes de virarem compromissos de produção. Quando uma decisão mudar, atualize este documento ou registre uma decisão arquitetural (ADR); não mantenha decisões conflitantes espalhadas entre prompts e conversas.

---

# 0. Como utilizar esta especificação

Este documento deve funcionar como a referência principal do projeto. Sempre que uma IA iniciar uma tarefa relacionada ao Ermis, ela deve:

1. Ler esta especificação antes de propor ou alterar arquitetura, banco de dados, fluxos ou interface.
2. Identificar quais requisitos e módulos são afetados pela tarefa.
3. Verificar o estado real do repositório antes de presumir que arquivos, bibliotecas ou funcionalidades já existem.
4. Respeitar as decisões registradas aqui, a menos que haja uma razão técnica concreta para propor uma mudança.
5. Não implementar funcionalidades futuras só porque aparecem neste documento. A prioridade e o escopo da tarefa atual prevalecem.
6. Trabalhar em entregas pequenas, completas, testáveis e revisáveis.
7. Atualizar documentação, testes, migrations e este documento quando a implementação alterar um comportamento ou decisão relevante.
8. Distinguir claramente o que está implementado, o que está planejado, o que é apenas uma ideia e o que ainda precisa ser validado.

## 0.1 Hierarquia de fontes de verdade

Em caso de divergência, utilizar esta ordem:

1. Requisitos e decisões aprovados mais recentemente no repositório (especificações e ADRs versionados).
2. Esta Master Specification, desde que não tenha sido superada por uma decisão posterior.
3. Implementação real e testes existentes, quando descrevem o comportamento atualmente entregue.
4. Conversas, prompts antigos e sugestões de IA.

Uma resposta anterior de IA não é uma decisão de produto por si só. Uma implementação existente também não deve ser considerada correta automaticamente se contradizer requisitos aprovados.

## 0.2 Convenções utilizadas

- **MUST / DEVE:** requisito obrigatório para a entrega indicada.
- **SHOULD / DEVERIA:** recomendação forte; só deve ser ignorada com justificativa.
- **MAY / PODE:** opção permitida, normalmente dependente de contexto.
- **P0:** necessário para o MVP ou para segurança e funcionamento básico.
- **P1:** importante para a experiência inicial, mas pode entrar após o primeiro núcleo funcional.
- **P2:** evolução futura, experimentação ou refinamento.
- **MVP:** primeira versão utilizável, com um conjunto intencionalmente limitado de funcionalidades.
- **ADR:** Architecture Decision Record, registro de uma decisão arquitetural e de suas consequências.
- **RLS:** Row Level Security, controle de acesso a linhas no PostgreSQL.
- **SDD:** Spec-Driven Development, desenvolvimento orientado por especificações verificáveis.

---

# 1. Visão do produto

## 1.1 O que é o Ermis

O **Ermis** é uma plataforma social, gamer e produtiva que combina comunicação, comunidades, presença em tempo real, atividades compartilhadas e ferramentas de organização em um único ambiente digital.

A referência funcional mais próxima é o Discord, mas o objetivo não é criar apenas um clone. O Ermis deve aproveitar a familiaridade de chat, amigos, grupos, servidores/comunidades e canais, desenvolvendo uma identidade própria: mais sofisticada, organizada, leve, elegante e conectada à produtividade.

O produto deverá atender, principalmente, dois públicos que frequentemente se sobrepõem:

- **Público gamer:** pessoas que conversam com amigos, formam grupos, jogam juntas, participam de comunidades, compartilham tela e coordenam atividades.
- **Público produtivo:** estudantes, desenvolvedores, criadores, equipes e comunidades que precisam conversar, organizar projetos, compartilhar arquivos, estudar e trabalhar em conjunto.

O Ermis não deve obrigar o usuário a escolher entre uma plataforma para jogar e outra para produzir. A proposta é permitir que a mesma identidade, lista de amigos e estrutura de espaços sirvam a diferentes contextos.

## 1.2 Proposta de valor

**Um ambiente digital único para conectar pessoas, criar em conjunto, jogar, estudar e realizar projetos.**

O usuário deve conseguir:

- Conversar individualmente ou em grupos.
- Adicionar amigos e controlar sua presença.
- Criar e participar de comunidades e equipes.
- Organizar conversas em canais.
- Entrar em salas de voz e realizar chamadas.
- Compartilhar tela.
- Mostrar atividades e jogos, com controle de privacidade.
- Criar salas de foco, tarefas, projetos e eventos.
- Encontrar informações com pesquisa contextual.
- Personalizar seu perfil e a aparência da experiência.

## 1.3 Posicionamento

O Ermis busca combinar referências de categorias diferentes sem se tornar uma colagem de aplicativos:

| Referência | Aprendizado que interessa ao Ermis |
|---|---|
| Discord | Comunidades, amizades, mensagens, voz, canais e atividade gamer. |
| Slack | Organização de conversas e colaboração em equipe. |
| Linear | Clareza visual, navegação eficiente e sensação de produto premium. |
| Steam | Identidade gamer, jogos, grupos e atividade. |
| Notion | Organização de informações, páginas, notas e conhecimento. |

Essas referências são inspiração conceitual, não instruções para copiar interfaces, marcas, ativos ou código proprietário.

## 1.4 Pilares do produto

1. **Sophistication:** visual premium, consistente, limpo e bem hierarquizado.
2. **Performance:** interface responsiva, uso eficiente de memória e comportamento adequado em computadores modestos.
3. **Connectivity:** pessoas, amigos, grupos, comunidades e equipes conectados.
4. **Intelligence:** funções contextuais que reduzem esforço, organizam informações e ajudam o usuário a agir.
5. **Control:** privacidade, permissões e personalização compreensíveis para o usuário.

## 1.5 Sensação desejada

Ao abrir o aplicativo, o usuário deve perceber:

- **Inteligência:** sabe onde está e encontra o que precisa.
- **Qualidade:** a interface parece cuidadosamente construída.
- **Liberdade:** pode alternar entre lazer e produtividade sem trocar de ambiente.
- **Leveza:** o produto não parece pesado, barulhento ou visualmente poluído.

## 1.6 O que o Ermis não é

O Ermis não deve ser tratado como:

- Apenas um clone visual do Discord.
- Uma rede social pública baseada em feed infinito.
- Uma suíte empresarial complexa desde o primeiro lançamento.
- Um aplicativo gamer com neon e efeitos exagerados em todos os lugares.
- Um produto que precisa implementar todas as ideias deste documento antes de ser lançado.
- Uma plataforma que coleta ou exibe atividade privada sem consentimento claro.

---

# 2. Identidade de marca e direção visual

## 2.1 Direção criativa

A identidade deve transmitir tecnologia premium, sofisticação e confiança, preservando um toque gamer discreto.

Evitar:

- Neon exagerado e gradientes em excesso.
- Muitos efeitos de brilho ou partículas.
- Fontes futuristas difíceis de ler.
- Painéis, bordas e divisórias desnecessários.
- Animações longas que atrapalhem o uso.
- Aparência genérica de template SaaS.

Priorizar:

- Hierarquia tipográfica clara.
- Espaçamento consistente.
- Superfícies com contraste sutil.
- Bordas discretas.
- Ícones minimalistas.
- Estados de hover, foco, seleção, carregamento e erro bem definidos.
- Microinterações rápidas e discretas.
- Consistência entre módulos.

## 2.2 Paleta conceitual

### Tema principal: Dark / Obsidian

Paleta inicial sugerida (valores de referência; devem virar tokens de design):

- Fundo principal: `#0B0F14`
- Superfície primária: `#151B23`
- Superfície elevada: `#1D2530`
- Borda sutil: `#252D38`
- Texto principal: `#F1F3F5`
- Texto secundário: `#929BA8`
- Acento frio: `#B9DCE8`

### Tema alternativo: Light / Ivory

- Fundo principal: `#F4F5F1`
- Superfície: `#FFFFFF`
- Superfície secundária: `#E3E7E9`
- Acento mineral: `#A9CFC2`
- Texto principal: `#252C32`

As cores acima são uma direção inicial, não uma paleta final imutável. Contraste e acessibilidade devem ser testados antes da adoção definitiva.

## 2.3 Tipografia e ícones

- Tipografia recomendada: Geist ou Inter, ou outra família equivalente após avaliação de legibilidade, licença e desempenho.
- Ícones: Lucide como primeira opção.
- Não misturar muitos estilos de ícones.
- Evitar emojis como substitutos de ícones de navegação essenciais.

## 2.4 Logotipo

Explorar um símbolo geométrico minimalista baseado na letra **E** ou em três linhas/elementos conectados, representando comunicação, conexão e direção.

O logotipo precisa funcionar:

- Em tamanho pequeno, como ícone do aplicativo.
- Em fundos claros e escuros.
- Em versões monocromáticas.
- No site, tela de carregamento, avatar e material promocional.

Não considerar qualquer conceito gráfico como marca final sem revisão visual e verificação de disponibilidade de marca/domínio.

## 2.5 Princípios de interface

A estrutura padrão do aplicativo deve ter quatro áreas, ajustáveis conforme a tela:

1. **Navegação global:** acesso aos módulos principais.
2. **Sidebar contextual:** amigos, conversas, Spaces, canais ou itens da seção atual.
3. **Área principal:** chat, chamada, tarefas, páginas ou conteúdo selecionado.
4. **Painel contextual opcional:** perfil, participantes, detalhes e informações adicionais.

O painel contextual deve poder ser recolhido. A interface deve se adaptar a telas menores sem apenas comprimir a versão desktop.

## 2.6 Navegação global proposta

- **Home:** visão geral da atividade e dos espaços recentes.
- **Messages:** conversas individuais e em grupo.
- **Spaces:** comunidades, equipes e canais.
- **Focus:** salas de concentração e sessões de produtividade.
- **Discover:** descoberta de comunidades e espaços públicos.

Acesso ao perfil, configurações e controles de áudio deve ficar em uma área persistente e fácil de localizar.

## 2.7 Home / Your Overview

A Home é uma central pessoal, não apenas uma tela vazia. Poderá exibir:

- Saudação e status atual.
- Amigos online, de acordo com privacidade.
- Conversas recentes.
- Spaces acessados recentemente.
- Salas de voz ativas.
- Tarefas pendentes.
- Próximos eventos.
- Sessões de foco recentes ou em andamento.
- Atividades compartilhadas.

Os blocos devem ser configuráveis no futuro. No MVP, manter uma visão curta e útil, evitando excesso de informação.

---

# 3. Usuários, cenários e princípios de experiência

## 3.1 Personas funcionais

### Persona A — Gamer

Quer ver amigos online, descobrir o que estão jogando, entrar em uma party, conversar por voz e compartilhar tela. Valoriza baixa latência, simplicidade e presença confiável.

### Persona B — Estudante / pessoa em foco

Quer estudar com amigos, entrar em uma sala de concentração, organizar tarefas e compartilhar materiais. Valoriza organização, foco e ferramentas simples.

### Persona C — Desenvolvedor / criador

Quer uma comunidade ou equipe com canais, arquivos, blocos de código, tarefas e reuniões. Valoriza pesquisa, permissões, histórico e estrutura.

### Persona D — Administrador de comunidade

Precisa criar espaços, organizar canais, gerenciar membros, configurar permissões e moderar abusos. Valoriza controle, transparência e ferramentas de administração.

## 3.2 Jornadas principais

### Jornada 1 — Começar a usar

1. Usuário acessa o Ermis.
2. Cria uma conta ou entra.
3. Escolhe username e nome de exibição.
4. Configura avatar, status e preferências essenciais.
5. Encontra amigos ou cria/entra em um Space.
6. Chega à Home com próximos passos claros.

### Jornada 2 — Conversar com um amigo

1. Usuário pesquisa username.
2. Envia solicitação de amizade.
3. O destinatário aceita.
4. Os dois podem iniciar uma conversa.
5. Mensagens aparecem em tempo real.
6. O histórico permanece disponível para participantes autorizados.

### Jornada 3 — Criar um Space

1. Usuário cria um Space.
2. Define nome, descrição, ícone e visibilidade.
3. Sistema cria estrutura inicial de canais ou oferece modelo.
4. Proprietário convida pessoas.
5. Administrador configura cargos e permissões.
6. Membros acessam apenas áreas autorizadas.

### Jornada 4 — Entrar em voz e compartilhar tela

1. Usuário abre um canal de voz ou inicia uma chamada.
2. Backend verifica autorização.
3. Backend emite token de curta duração para o LiveKit.
4. Cliente conecta mídia.
5. Usuário ativa microfone, câmera ou compartilhamento de tela.
6. Participantes autorizados recebem as faixas de mídia.
7. Ao sair, a participação é encerrada e a interface atualizada.

### Jornada 5 — Transformar conversa em trabalho

1. Usuário identifica uma mensagem relevante.
2. Escolhe “Transformar em tarefa”.
3. Sistema cria tarefa vinculada à mensagem de origem.
4. Usuário define responsável, prioridade e prazo.
5. Tarefa aparece no projeto/board correspondente.
6. Alterações relevantes podem gerar notificações.

---

# 4. Mapa de módulos do produto

O Ermis será organizado em domínios funcionais. Cada domínio deve ter limites claros, componentes próprios e contratos de integração bem definidos.

| Domínio | Responsabilidade |
|---|---|
| Identity | Conta, autenticação, perfil e preferências. |
| Social | Amizades, bloqueios e relações entre usuários. |
| Communication | Mensagens, conversas, grupos e anexos. |
| Spaces | Comunidades, equipes, canais, membros e permissões. |
| Realtime | Presença, eventos, voz, vídeo e compartilhamento de tela. |
| Gaming | Atividade gamer, parties, LFG e integrações. |
| Productivity | Foco, tarefas, projetos, notas e eventos. |
| Intelligence | Busca avançada, resumos e assistente contextual. |
| Notifications | Notificações e preferências. |
| Safety & Moderation | Denúncias, bloqueios, moderação e auditoria. |
| Platform | Configuração, observabilidade, infraestrutura e administração. |

---

# 5. Requisitos funcionais por módulo

Os requisitos abaixo descrevem o comportamento esperado. A prioridade é uma indicação de planejamento; pode ser ajustada por um plano de release aprovado.

## 5.1 Identity — conta e perfil

### Cadastro e autenticação

- **IDN-001 [P0]** O usuário MUST conseguir criar conta usando e-mail e senha.
- **IDN-002 [P0]** O usuário MUST conseguir entrar e sair de sua conta.
- **IDN-003 [P0]** O usuário MUST conseguir recuperar acesso por fluxo seguro de redefinição de senha.
- **IDN-004 [P0]** O sistema SHOULD oferecer verificação de e-mail antes de liberar ações sensíveis ou conforme política definida.
- **IDN-005 [P1]** O sistema MAY oferecer provedores OAuth, começando por Google, após configuração e validação.
- **IDN-006 [P1]** O sistema SHOULD oferecer autenticação de dois fatores.
- **IDN-007 [P0]** A sessão deve ser tratada com segurança e não deve depender de segredos expostos no cliente.

### Identidade pública

- **IDN-010 [P0]** Cada conta MUST possuir identificador interno único, preferencialmente UUID.
- **IDN-011 [P0]** Cada usuário MUST possuir username único, com regras documentadas para caracteres, normalização e alteração.
- **IDN-012 [P0]** O perfil MUST permitir nome de exibição e avatar.
- **IDN-013 [P1]** O perfil SHOULD permitir banner e biografia.
- **IDN-014 [P1]** O perfil SHOULD permitir links externos configuráveis pelo usuário.
- **IDN-015 [P1]** O perfil MAY exibir badges e conquistas.
- **IDN-016 [P1]** O usuário SHOULD controlar quais campos do perfil são públicos, visíveis a amigos ou privados.

### Status e atividade

- **IDN-020 [P0]** O usuário MUST poder escolher um estado básico: online, ausente, ocupado e invisível.
- **IDN-021 [P1]** O usuário SHOULD poder definir mensagem de status personalizada.
- **IDN-022 [P1]** O usuário MAY escolher estados contextuais: Gaming, Working, Studying, Focusing e Do Not Disturb.
- **IDN-023 [P0]** O sistema MUST respeitar preferências de privacidade antes de exibir presença ou atividade.
- **IDN-024 [P1]** Atividade de jogos/projetos MUST ser compartilhada somente quando o usuário habilitar ou autorizar a integração relevante.

## 5.2 Social — amigos e bloqueios

- **SOC-001 [P0]** O usuário MUST conseguir pesquisar outro usuário por username.
- **SOC-002 [P0]** O usuário MUST conseguir enviar solicitação de amizade.
- **SOC-003 [P0]** O destinatário MUST conseguir aceitar ou recusar solicitação.
- **SOC-004 [P0]** O usuário MUST conseguir remover uma amizade.
- **SOC-005 [P0]** O usuário MUST conseguir bloquear outro usuário.
- **SOC-006 [P0]** O sistema MUST impedir interações privadas não permitidas entre usuários bloqueados, conforme política definida.
- **SOC-007 [P1]** O usuário SHOULD poder favoritar amigos.
- **SOC-008 [P1]** O usuário SHOULD conseguir filtrar amigos por presença.
- **SOC-009 [P2]** O sistema MAY sugerir pessoas de Spaces compartilhados, com controles contra exposição indesejada.

## 5.3 Communication — mensagens e conversas

### Conversas

- **COM-001 [P0]** O sistema MUST suportar conversas individuais.
- **COM-002 [P0]** O sistema MUST suportar conversas em grupo.
- **COM-003 [P0]** O sistema MUST manter uma lista de participantes autorizados por conversa.
- **COM-004 [P0]** Usuários não participantes MUST NOT conseguir ler o conteúdo da conversa.
- **COM-005 [P1]** Grupos SHOULD permitir nome, imagem, descrição e administradores.
- **COM-006 [P1]** O sistema SHOULD permitir adicionar ou remover participantes, respeitando permissões e regras de histórico.

### Mensagens

- **COM-010 [P0]** Usuários autorizados MUST conseguir enviar e receber mensagens em tempo real.
- **COM-011 [P0]** Mensagens MUST ser persistidas no PostgreSQL.
- **COM-012 [P0]** O sistema MUST manter autor, destino e timestamps de criação.
- **COM-013 [P0]** O usuário MUST conseguir consultar histórico paginado.
- **COM-014 [P1]** O usuário SHOULD conseguir editar mensagens próprias, respeitando janela/política de edição.
- **COM-015 [P1]** O usuário SHOULD conseguir excluir mensagens próprias.
- **COM-016 [P1]** O usuário SHOULD conseguir reagir com emojis.
- **COM-017 [P1]** O usuário SHOULD conseguir responder a uma mensagem específica.
- **COM-018 [P1]** O sistema SHOULD suportar threads ou respostas encadeadas.
- **COM-019 [P1]** O usuário SHOULD conseguir fixar mensagens quando tiver permissão.
- **COM-020 [P1]** O sistema SHOULD suportar menções a usuários.
- **COM-021 [P1]** O sistema SHOULD exibir indicador de digitação como evento temporário.
- **COM-022 [P1]** O sistema SHOULD exibir estado de entrega/leitura quando a política e a UX estiverem definidas.
- **COM-023 [P1]** O sistema SHOULD oferecer busca dentro de conversa.
- **COM-024 [P1]** O sistema SHOULD oferecer pré-visualização segura de links.
- **COM-025 [P1]** O compositor SHOULD suportar blocos de código com identificação de linguagem e ação para copiar.
- **COM-026 [P2]** O sistema MAY suportar mensagens de voz.
- **COM-027 [P2]** O sistema MAY suportar enquetes.
- **COM-028 [P2]** O sistema MAY suportar mensagens agendadas.
- **COM-029 [P1]** O sistema SHOULD permitir salvar mensagens e conteúdo em um espaço pessoal “Saved Messages”.
- **COM-030 [P1]** O sistema SHOULD permitir transformar uma mensagem em tarefa, preservando referência à mensagem original.

### Anexos

- **COM-040 [P0]** O usuário autorizado MUST conseguir anexar tipos de arquivo aprovados.
- **COM-041 [P0]** O sistema MUST validar tipo, tamanho e permissão de upload.
- **COM-042 [P0]** O arquivo MUST ser armazenado em Storage, não como blob grande na tabela de mensagens.
- **COM-043 [P0]** O banco MUST armazenar metadados e referência protegida ao arquivo.
- **COM-044 [P0]** Arquivos privados MUST exigir autorização para leitura ou URL temporária.
- **COM-045 [P1]** O sistema SHOULD permitir imagens, documentos e outros tipos definidos pela política de segurança.

## 5.4 Spaces — comunidades, equipes e canais

### Spaces

- **SPA-001 [P0]** Usuários autorizados MUST conseguir criar um Space.
- **SPA-002 [P0]** Um Space MUST possuir proprietário, nome, identificador e configurações básicas.
- **SPA-003 [P0]** O Space MUST possuir membros.
- **SPA-004 [P0]** Um Space MUST permitir convidar usuários por mecanismo seguro.
- **SPA-005 [P1]** O Space SHOULD permitir imagem, descrição e visibilidade configurável.
- **SPA-006 [P1]** O sistema SHOULD oferecer modelos para comunidade gamer, equipe, estudos ou desenvolvimento.

### Canais

- **SPA-010 [P0]** Um Space MUST suportar canais de texto.
- **SPA-011 [P0]** O sistema SHOULD suportar canais de voz.
- **SPA-012 [P1]** O sistema SHOULD suportar canais de anúncio.
- **SPA-013 [P2]** O sistema MAY suportar fóruns, recursos, tarefas e eventos como tipos de canal ou vistas especializadas.
- **SPA-014 [P0]** Canais privados MUST ser acessíveis somente a membros autorizados.
- **SPA-015 [P0]** O sistema MUST verificar permissões no backend/banco, não apenas ocultar elementos na interface.

### Cargos e permissões

- **SPA-020 [P0]** Cada Space MUST ter proprietário.
- **SPA-021 [P0]** O sistema MUST suportar cargos básicos de Owner, Administrator, Moderator, Member e Guest, ou equivalentes configuráveis.
- **SPA-022 [P0]** O sistema MUST suportar permissões para ler, enviar mensagens, gerenciar canais e gerenciar membros conforme matriz definida.
- **SPA-023 [P1]** Administradores SHOULD poder criar cargos personalizados.
- **SPA-024 [P1]** O sistema SHOULD suportar permissões por canal, com regras de precedência documentadas.
- **SPA-025 [P0]** Alterações de cargos e permissões MUST gerar registro de auditoria quando forem ações administrativas relevantes.

## 5.5 Realtime — presença, áudio, vídeo e tela

### Presença e eventos

- **RT-001 [P0]** O sistema MUST oferecer presença online com estado temporário.
- **RT-002 [P0]** Presença MUST respeitar configuração de invisibilidade e privacidade.
- **RT-003 [P1]** Indicador de digitação MUST ser tratado como evento temporário, não como mensagem persistente.
- **RT-004 [P1]** Eventos em tempo real SHOULD ser separados de dados duráveis.

### Voz e vídeo

- **RT-010 [P0 para MVP se chamadas forem incluídas no MVP aprovado]** Usuários autorizados MUST conseguir entrar e sair de salas de voz.
- **RT-011 [P0 para MVP se chamadas forem incluídas no MVP aprovado]** O usuário MUST conseguir ativar/desativar microfone.
- **RT-012 [P1]** O sistema SHOULD suportar vídeo.
- **RT-013 [P0 para MVP se screen share estiver no MVP aprovado]** Usuários autorizados MUST conseguir compartilhar a tela.
- **RT-014 [P1]** O usuário SHOULD escolher tela inteira, janela ou aba quando o navegador/sistema suportar.
- **RT-015 [P1]** O usuário SHOULD conseguir selecionar dispositivo de entrada e saída.
- **RT-016 [P1]** O usuário SHOULD conseguir ajustar volume por participante.
- **RT-017 [P1]** A interface SHOULD indicar claramente quem está falando e quem está transmitindo.
- **RT-018 [P0]** O backend MUST validar a autorização antes de emitir token de sala.
- **RT-019 [P0]** Tokens de acesso ao serviço de mídia MUST ser gerados no backend e ter escopo e duração limitados.

### Qualidade e robustez

- **RT-020 [P1]** A aplicação SHOULD reagir a falhas de conexão com estados claros e tentativa de reconexão controlada.
- **RT-021 [P1]** A qualidade de mídia SHOULD adaptar-se às condições de rede e capacidades do dispositivo, conforme suporte do provedor.
- **RT-022 [P1]** Áudio deve ser a experiência de menor fricção; câmera e compartilhamento devem ser opcionais.
- **RT-023 [P0]** O produto MUST informar ao usuário quando microfone, câmera ou tela estiverem sendo utilizados.

## 5.6 Gaming

- **GAM-001 [P1]** O perfil SHOULD permitir exibir jogos favoritos.
- **GAM-002 [P1]** O usuário SHOULD poder compartilhar atividade gamer manualmente.
- **GAM-003 [P1]** O sistema SHOULD permitir criar parties e convidar amigos.
- **GAM-004 [P1]** O sistema SHOULD oferecer busca de jogadores/LFG com filtros como jogo, modo, idioma e plataforma, quando disponíveis.
- **GAM-005 [P2]** O sistema MAY integrar Steam e outras plataformas por APIs oficiais e autorizadas.
- **GAM-006 [P2]** O sistema MAY exibir conquistas ou estatísticas recebidas por integrações permitidas.
- **GAM-007 [P0 de privacidade]** Integrações MUST respeitar permissões, termos e controles definidos pelo serviço externo e pelo usuário.

## 5.7 Productivity

### Focus Rooms

- **PRO-001 [P1]** Usuários SHOULD conseguir criar e entrar em salas de foco.
- **PRO-002 [P1]** O sistema SHOULD oferecer sessões de duração configurável, incluindo presets como 25, 50 e 90 minutos.
- **PRO-003 [P1]** A sala SHOULD mostrar progresso de sessão de forma discreta.
- **PRO-004 [P1]** O sistema SHOULD suportar pausas e histórico de sessões.
- **PRO-005 [P2]** O sistema MAY suportar música ambiente, desde que fontes e direitos estejam corretamente tratados.

### Tasks e Projects

- **PRO-010 [P1]** Usuários autorizados SHOULD conseguir criar tarefas em um Space/projeto.
- **PRO-011 [P1]** Uma tarefa SHOULD possuir título, descrição, responsável, prazo, prioridade e status.
- **PRO-012 [P1]** O sistema SHOULD oferecer fluxo inicial Backlog → To do → In progress → Review → Done, configurável no futuro.
- **PRO-013 [P1]** Tarefas SHOULD aceitar comentários e anexos.
- **PRO-014 [P1]** O sistema SHOULD permitir vincular tarefa a uma mensagem.
- **PRO-015 [P1]** O sistema SHOULD oferecer quadro Kanban.

### Notes e Knowledge

- **PRO-020 [P2]** Spaces MAY possuir notas e documentos compartilhados.
- **PRO-021 [P2]** O sistema MAY oferecer áreas de conhecimento e materiais de estudo.
- **PRO-022 [P2]** O sistema MAY oferecer notas de reuniões e documentação de projetos.

### Calendar e Events

- **PRO-030 [P2]** O sistema MAY oferecer eventos, reuniões, sessões de jogo e estudos coletivos.
- **PRO-031 [P2]** Eventos SHOULD suportar data, horário, fuso, participantes e notificações.

## 5.8 Intelligence

- **AI-001 [P2]** O sistema MAY resumir conversas longas ou atividade desde a última visita.
- **AI-002 [P2]** O sistema MAY oferecer busca semântica/contextual.
- **AI-003 [P2]** O sistema MAY sugerir tarefas a partir de mensagens, sempre com confirmação do usuário.
- **AI-004 [P2]** O sistema MAY resumir reuniões somente com transparência e consentimento adequado.
- **AI-005 [P2]** O assistente contextual MAY ajudar a localizar conteúdo e organizar projetos.
- **AI-006 [P0 de privacidade]** Dados privados MUST NOT ser enviados a serviços de IA sem base apropriada, transparência, configuração e autorização necessárias.
- **AI-007 [P0 de integridade]** A IA MUST distinguir conteúdo recuperado de inferências e MUST NOT executar ações com efeitos relevantes sem confirmação, quando aplicável.

## 5.9 Notifications

- **NOT-001 [P0]** O sistema MUST suportar notificações internas para eventos essenciais.
- **NOT-002 [P1]** O sistema SHOULD suportar preferências por tipo de notificação.
- **NOT-003 [P1]** O sistema SHOULD suportar notificações do navegador, após permissão explícita.
- **NOT-004 [P2]** O sistema MAY suportar push nativo em aplicações futuras.
- **NOT-005 [P1]** O usuário SHOULD poder silenciar conversas, canais e Spaces.
- **NOT-006 [P1]** Menções, convites e tarefas atribuídas SHOULD ser distinguíveis visualmente.

## 5.10 Safety & Moderation

- **SAFE-001 [P0]** O usuário MUST conseguir bloquear outro usuário.
- **SAFE-002 [P0]** O usuário MUST conseguir denunciar usuário, mensagem ou Space, de acordo com escopo definido.
- **SAFE-003 [P0]** Administradores autorizados MUST conseguir aplicar ações de moderação.
- **SAFE-004 [P0]** Ações administrativas relevantes MUST gerar trilha de auditoria.
- **SAFE-005 [P0]** O sistema MUST limitar abusos por rate limiting e validação de operações.
- **SAFE-006 [P1]** O sistema SHOULD permitir silenciar usuários ou canais sem necessariamente bloquear.
- **SAFE-007 [P0]** O produto MUST ter política de privacidade, termos de uso e processo para solicitações relacionadas a dados, conforme legislação aplicável.

---

# 6. Escopo do MVP e evolução

O Ermis completo é uma visão de longo prazo. O MVP deve provar que o núcleo social e comunicacional funciona bem.

## 6.1 MVP proposto: Ermis Core

### Incluído no MVP

**Identity**
- Cadastro, login, logout e recuperação de senha.
- Perfil com username, nome de exibição e avatar.
- Status básico.
- Configurações essenciais de conta e privacidade.

**Social**
- Busca de usuários.
- Solicitações de amizade.
- Aceitar, recusar e remover amizades.
- Bloqueio.

**Communication**
- Conversas individuais e em grupo.
- Mensagens em tempo real e persistidas.
- Histórico paginado.
- Respostas/replies e reações, conforme capacidade da primeira entrega.
- Edição e exclusão próprias, conforme política.
- Upload de imagens/arquivos com limites.

**Spaces**
- Criar Space.
- Convidar membros.
- Criar canais de texto.
- Cargos básicos e permissões essenciais.

**Realtime**
- Presença básica.
- Protótipo de voz e compartilhamento de tela validado cedo.
- A inclusão de chamadas completas no release MVP depende de estabilidade, custo e testes. Não anunciar como pronto antes de validar.

**Experiência**
- Home.
- Dark e Light Mode.
- Navegação principal.
- Notificações essenciais.
- Configurações.
- Busca básica.

## 6.2 Depois do MVP — P1

- Chamadas de voz mais completas e vídeo.
- Cargos personalizados e permissões por canal.
- Threads, mensagens fixadas e busca avançada.
- Saved Messages.
- Salas de foco.
- Tarefas e quadro Kanban.
- Eventos e notificações refinadas.
- Gaming parties e LFG.
- Profile Showcase e personalizações avançadas.

## 6.3 Futuro — P2

- Integrações profundas com jogos e plataformas externas.
- IA para resumos, busca semântica e extração de tarefas.
- Notas e documentos colaborativos.
- Ermis Plus e Ermis Teams.
- Aplicativo desktop com Tauri.
- Aplicativo móvel nativo, se houver validação de demanda.
- Marketplace cosmético/temas, se fizer sentido para o negócio.

## 6.4 Regra de escopo

Não expandir o MVP automaticamente só porque uma funcionalidade aparece na visão completa. Toda inclusão deve ter:

1. Problema de usuário que resolve.
2. Requisito identificável.
3. Impacto técnico e de custo estimado.
4. Critérios de aceite.
5. Decisão de prioridade aprovada.

---

# 7. Arquitetura técnica proposta

## 7.1 Princípio arquitetural

Começar com uma arquitetura **modular e simples**, evitando microserviços prematuros. A aplicação web pode ser um único projeto React/TypeScript, com módulos bem separados, enquanto serviços gerenciados cuidam de autenticação, banco, arquivos e mídia.

Separar responsabilidades:

- Cliente: interface, estado local, validação de experiência e conexão com serviços.
- Backend/Supabase: autenticação, persistência, autorização, operações seguras e dados.
- LiveKit: transporte de áudio, vídeo e compartilhamento de tela.
- Storage: arquivos e imagens.
- Serviços complementares: e-mail, monitoramento, analytics e automações, quando necessários.

## 7.2 Stack inicial recomendada

| Camada | Escolha inicial | Responsabilidade |
|---|---|---|
| Linguagem principal | TypeScript | Frontend e lógica de aplicação. |
| Frontend | React | Interface modular e interativa. |
| Build/dev server | Vite | Desenvolvimento e compilação. |
| Estilo | Tailwind CSS | Tokens e estilização. |
| Componentes acessíveis | Radix UI / shadcn/ui | Base de componentes customizáveis. |
| Ícones | Lucide | Iconografia consistente. |
| Rotas | React Router | Navegação da SPA. |
| Estado compartilhado | Zustand | Estado global de interface quando necessário. |
| Cache/servidor | TanStack Query | Consultas, cache, invalidação e sincronização. |
| Backend gerenciado | Supabase | Auth, PostgreSQL, Realtime, Storage e Edge Functions. |
| Banco relacional | PostgreSQL | Dados persistentes. |
| Comunicação de mídia | LiveKit / WebRTC | Áudio, vídeo e tela. |
| Desktop futuro | Tauri 2 + Rust | Empacotamento e recursos nativos. |
| Testes | Vitest + Testing Library + Playwright | Testes unitários, integração e ponta a ponta. |

As versões específicas das dependências devem ser escolhidas no início da implementação, respeitando compatibilidade e documentação oficial atual. Não fixar versões antigas copiadas de exemplos sem verificar suporte.

## 7.3 Por que React + TypeScript + Vite

O produto é uma aplicação altamente interativa, com navegação persistente, mensagens em tempo real, estados de presença, chamadas e painéis contextuais. Uma SPA com React e Vite atende bem ao aplicativo autenticado. Um site institucional separado pode receber estratégia de SEO própria.

Next.js é uma alternativa aceitável caso haja uma decisão concreta de unificar site público e aplicação. Não migrar de stack sem analisar o custo e o benefício.

## 7.4 Supabase

Utilizar Supabase inicialmente para:

- Auth.
- PostgreSQL.
- Row Level Security.
- Realtime para eventos e presença.
- Storage.
- Edge Functions para operações de backend que precisem de lógica segura.

Não usar o Supabase como substituto de um servidor de mídia. Mensagens são persistidas no banco; áudio e vídeo são transmitidos pelo LiveKit.

## 7.5 LiveKit

Utilizar LiveKit Cloud inicialmente, salvo decisão posterior baseada em custos e requisitos operacionais.

Responsabilidades:

- Salas de mídia.
- Publicação e assinatura de faixas de áudio/vídeo.
- Compartilhamento de tela.
- Participantes e eventos de sessão.
- Controles de mídia suportados pelo SDK.

O backend do Ermis deve gerar tokens de acesso ao LiveKit. Nunca colocar API secret do LiveKit no frontend. O token precisa ser limitado ao usuário, sala e permissões necessárias.

Validar desde cedo compatibilidade de captura de tela, áudio compartilhado, dispositivos, navegadores e futura versão desktop.

## 7.6 Serviços complementares

| Serviço | Uso proposto | Quando adicionar |
|---|---|---|
| GitHub | Repositório, branches e revisão. | Desde o início. |
| GitHub Actions | CI, testes e build. | Desde o início ou assim que houver testes. |
| Vercel | Deploy do frontend. | Primeiro ambiente publicado. |
| Sentry | Erros e observabilidade de frontend. | Antes de beta externo. |
| PostHog | Métricas de produto, com controles de privacidade. | Quando houver usuários de teste. |
| Resend | E-mails transacionais. | Quando Auth/e-mails exigirem configuração própria. |
| Cloudflare | DNS, proteção e recursos de rede. | Conforme domínio e exposição pública. |
| Redis | Cache, filas ou coordenação, se necessário. | Somente após necessidade comprovada. |
| Cloudflare R2 | Armazenamento de objetos em escala. | Reavaliar quando volume/custo justificar. |

## 7.7 Ambientes

Manter ambientes separados:

- **Local:** desenvolvimento na máquina do desenvolvedor.
- **Development/Preview:** integração de branches e testes.
- **Staging:** ambiente próximo da produção para validação.
- **Production:** usuários reais.

Não compartilhar banco de produção com testes locais. Não executar migrations destrutivas diretamente em produção sem revisão, backup e plano de rollback.

---

# 8. Arquitetura lógica e fluxo de dados

## 8.1 Visão geral

```text
ERMIS CLIENT
React + TypeScript + Vite
|
+--------------+---------------+
| | |
v v v
SUPABASE LIVEKIT EXTERNAL SERVICES
| | |
+-------+------+ | e-mail / analytics /
| | | | monitoring (optional)
v v v v
Auth PostgreSQL Realtime Audio / Video / Screen
|
+-----+------+
| |
v v
Storage Edge Functions
```

## 8.2 Fluxo de envio de mensagem

1. Usuário digita e envia mensagem.
2. Cliente confirma que existe sessão válida.
3. Cliente chama a operação autorizada ou insere a mensagem conforme as políticas RLS aplicáveis.
4. Banco valida autorização e integridade.
5. Mensagem é persistida no PostgreSQL.
6. Evento em tempo real informa participantes autorizados.
7. Clientes atualizam a interface e o cache.
8. Usuários offline recebem a mensagem ao consultar o histórico depois.

A persistência não deve depender exclusivamente do evento em tempo real. Realtime é um mecanismo de atualização, não o histórico definitivo.

## 8.3 Fluxo de chamada

1. Usuário seleciona canal/sala ou inicia chamada.
2. Cliente solicita autorização ao backend.
3. Backend verifica autenticação, participação, bloqueios e permissões.
4. Backend emite token LiveKit com identidade, sala, grants e expiração adequados.
5. Cliente conecta ao LiveKit.
6. Cliente publica/assina faixas permitidas.
7. Eventos de participantes atualizam a interface.
8. Ao sair, cliente desconecta; estado transitório é limpo.

## 8.4 Persistência versus eventos temporários

Persistir no PostgreSQL:

- Contas e perfis.
- Amizades e bloqueios.
- Conversas e participantes.
- Mensagens e reações.
- Spaces, canais, cargos e memberships.
- Tarefas, projetos, eventos e configurações.
- Notificações persistentes.
- Registros de auditoria.

Tratar como eventos/estado temporário, conforme necessidade:

- Digitação.
- Presença online atual.
- Participantes conectados à mídia.
- Estado de conexão.
- Indicadores efêmeros de atividade.

Não escrever no banco a cada segundo apenas para manter alguém como online. Usar Presence/heartbeat e guardar timestamps persistentes apenas quando necessário.

---

# 9. Modelo de dados inicial

Este é um modelo lógico inicial. A estrutura física, constraints, índices, enums, políticas RLS e migrations devem ser detalhados por módulo antes da implementação correspondente.

## 9.1 Regras gerais

- IDs internos preferencialmente UUID.
- Timestamps armazenados em UTC (`timestamptz`).
- `created_at` e `updated_at` nas entidades persistentes relevantes.
- FKs explícitas e constraints para integridade.
- Índices para consultas frequentes e ordenação de mensagens.
- Username normalizado e único.
- Paginação por cursor para mensagens e listas grandes.
- Não armazenar arquivos binários grandes nas tabelas de domínio.
- Não confiar em validação apenas no frontend.
- Separar dados públicos do perfil e preferências privadas quando isso simplificar a política de acesso.

## 9.2 Domínios e tabelas

### Identity

**profiles**
- `id` — UUID, PK e referência à identidade Auth.
- `username` — identificador público único e normalizado.
- `display_name` — nome de exibição.
- `avatar_path` — referência ao Storage.
- `banner_path` — referência opcional ao Storage.
- `bio` — biografia opcional.
- `created_at`, `updated_at`.

**user_settings**
- `user_id` — PK/FK.
- Preferências de presença e privacidade.
- Preferências de notificação.
- Tema e configurações de interface.
- Campos de configuração devem ser tipados/documentados, não um JSON sem contrato para tudo.

### Social

**friendships**
- `id`.
- `requester_id`.
- `addressee_id`.
- `status` — pending, accepted, rejected, canceled (ou modelo equivalente).
- Timestamps.
- Constraint para impedir solicitação duplicada e relações inválidas.

**blocks**
- `blocker_id`.
- `blocked_id`.
- `created_at`.
- PK composta ou constraint única.

### Communication

**conversations**
- `id`.
- `conversation_type` — direct ou group.
- `name`, `avatar_path` — aplicáveis a grupo.
- `created_by`.
- Timestamps.

**conversation_members**
- `conversation_id`.
- `user_id`.
- `role` ou permissões específicas, se necessário.
- `joined_at`, `left_at` quando houver saída/histórico.
- Estado de leitura/notificação pode ser modelado em tabela própria conforme requisito.

**messages**
- `id`.
- `sender_id`.
- `conversation_id` nullable.
- `channel_id` nullable.
- `parent_message_id` nullable para replies/threads.
- `content`.
- `content_type` quando necessário.
- `created_at`, `updated_at`, `deleted_at` se houver soft delete.
- **Regra obrigatória:** cada mensagem deve pertencer a exatamente um destino: uma conversa OU um canal. Implementar CHECK constraint para impedir os dois destinos preenchidos ou ambos vazios.
- A autoria e o destino devem ser validados por política/trigger/função segura, não aceitos cegamente do cliente.

**message_reactions**
- `message_id`.
- `user_id`.
- `reaction`.
- `created_at`.
- Constraint para evitar duplicidade da mesma reação pelo mesmo usuário, conforme UX definida.

**attachments**
- `id`.
- `message_id`.
- `uploaded_by`.
- `storage_path`.
- `original_filename`.
- `mime_type`.
- `size_bytes`.
- `created_at`.
- Não expor path privado como URL pública permanente.

**saved_items** (P1)
- `id`, `user_id`, referência a mensagem/link/arquivo, anotação opcional e timestamps.

### Spaces

**spaces**
- `id`.
- `owner_id`.
- `name`.
- `slug` ou identificador de convite, conforme regra.
- `description`.
- `icon_path`.
- `visibility`.
- Timestamps.

**space_members**
- `space_id`.
- `user_id`.
- `joined_at`.
- Estado e dados de membership necessários.
- Constraint única por `(space_id, user_id)`.

**channels**
- `id`.
- `space_id`.
- `name`.
- `channel_type` — text, voice, announcement, forum, resource etc., com enum controlado.
- `description`.
- `position`.
- `is_private` ou política de visibilidade equivalente.
- Timestamps.

**roles**
- `id`.
- `space_id`.
- `name`.
- `position`.
- `permissions` em representação tipada e validada, ou tabela normalizada se a complexidade justificar.
- `is_system_role`.

**member_roles**
- `space_id`.
- `user_id`.
- `role_id`.
- Constraint para evitar atribuições repetidas.

**channel_permissions / channel_role_overrides** (se permissões por canal entrarem no escopo)
- Relacionam canal/cargo e allow/deny de permissões.
- A precedência entre owner, cargo, usuário e overrides deve ser documentada e testada antes de implementação.

### Notifications e segurança

**notifications**
- `id`.
- `user_id` destinatário.
- `type`.
- `payload` estruturado e validado.
- `read_at`.
- `created_at`.

**reports**
- `id`.
- `reporter_id`.
- `target_type` e `target_id` ou referências normalizadas.
- `reason`.
- `details`.
- `status`.
- Timestamps.

**moderation_actions**
- Autor da ação, alvo, tipo, motivo, escopo e timestamps.

**audit_logs**
- Ator, ação, entidade, identificador, metadados mínimos e timestamp.
- Evitar guardar conteúdo privado desnecessário em logs.
- Acesso restrito a administradores autorizados.

### Productivity (P1/P2)

**projects**
- `id`, `space_id`, `name`, `description`, `created_by`, timestamps.

**tasks**
- `id`, `project_id` ou `space_id`, `title`, `description`, `assignee_id`, `created_by`, `status`, `priority`, `due_at`, `source_message_id`, timestamps.

**task_comments**
- `id`, `task_id`, `author_id`, `content`, timestamps.

**focus_rooms / focus_sessions**
- Salas e sessões com participantes, início, término, duração planejada e estado.

**events**
- `id`, `space_id`, `created_by`, `title`, `description`, `starts_at`, `ends_at`, `timezone`, timestamps.

**notes / documents**
- Adicionar somente quando Notes/Knowledge entrar no escopo, com definição de versionamento e permissões.

## 9.3 Relações principais

- Um perfil pertence a uma conta.
- Um usuário pode participar de várias amizades e bloqueios.
- Uma conversa possui vários participantes.
- Uma conversa possui várias mensagens.
- Um Space possui vários membros, canais e cargos.
- Um canal pertence a um Space.
- Um Space Member pode receber vários cargos.
- Uma mensagem pode possuir anexos e reações.
- Uma mensagem pode responder a outra mensagem.
- Uma tarefa pode referenciar uma mensagem de origem.

## 9.4 Índices iniciais a avaliar

- `profiles(username)` com unicidade case-insensitive/normalizada.
- `friendships(requester_id, status)` e `friendships(addressee_id, status)`.
- `conversation_members(user_id, conversation_id)`.
- `messages(conversation_id, created_at DESC, id DESC)`.
- `messages(channel_id, created_at DESC, id DESC)`.
- `messages(sender_id, created_at DESC)` quando houver consulta relevante.
- `space_members(user_id, space_id)` e unicidade de membership.
- `channels(space_id, position)`.
- `notifications(user_id, read_at, created_at DESC)`.
- Índices nas FKs usadas em joins e políticas RLS.

A lista definitiva deve ser orientada por consultas reais e plano de execução, não por criação indiscriminada de índices.

---

# 10. Autorização, RLS e segurança

Segurança é parte da arquitetura, não uma etapa cosmética antes do lançamento.

## 10.1 Princípios

- Negar por padrão e permitir explicitamente.
- Validar autorização no backend/banco.
- Não confiar em IDs enviados pelo cliente.
- Minimizar dados expostos.
- Usar privilégios mínimos.
- Separar ações públicas de operações administrativas.
- Nunca incluir secrets em código client-side, commits, logs ou documentação pública.
- Proteger Storage com políticas correspondentes aos dados.

## 10.2 Autenticação e segredos

- A autenticação será baseada no Supabase Auth.
- Chaves públicas apropriadas podem estar no frontend quando o serviço exigir, mas nunca chaves administrativas.
- `service_role` do Supabase MUST permanecer em ambiente seguro de servidor.
- API secret do LiveKit MUST permanecer em ambiente seguro de servidor.
- Tokens de salas devem ser curtos, limitados e emitidos após checagem de permissão.
- Variáveis de ambiente devem ser documentadas em `.env.example`, sem valores reais.

## 10.3 RLS

Habilitar RLS em tabelas expostas e criar políticas para cada operação.

Exemplos de regras esperadas:

- Usuário só altera campos próprios do perfil.
- Usuário só consulta mensagens de conversas das quais participa.
- Usuário só consulta mensagens de canais aos quais tem acesso.
- Usuário que não integra Space privado não consulta seus membros/canais/conteúdo restrito.
- Usuário não consegue atribuir a si mesmo cargo de administrador.
- Apenas membros com permissão conseguem enviar mensagens em canais restritos.
- Bloqueios são considerados nas operações de comunicação privada.
- Arquivos privados só podem ser lidos por pessoas autorizadas.

As políticas devem ser testadas com usuários diferentes e casos negativos. Testar somente com a conta proprietária do projeto não é suficiente.

## 10.4 Segurança de uploads

- Definir whitelist de tipos de arquivo.
- Limitar tamanho por tipo e plano.
- Validar MIME e extensão, sem confiar apenas no nome.
- Evitar execução de arquivos enviados.
- Usar paths não previsíveis quando adequado.
- Armazenar arquivos privados em buckets privados.
- Gerar URLs assinadas com validade limitada.
- Avaliar antivírus/scan de arquivos conforme risco e volume.

## 10.5 Abuso e moderação

- Rate limiting para login, solicitação de amizade, mensagens, convites e uploads.
- Proteção contra spam e flood.
- Denúncia de conteúdo/usuário/Space.
- Bloqueio e silenciamento.
- Logs de ações administrativas.
- Ferramentas mínimas de investigação para moderadores autorizados.

## 10.6 Privacidade e conformidade

O produto será desenvolvido considerando a LGPD e as obrigações legais aplicáveis. Antes de abrir ao público, definir:

- Política de privacidade.
- Termos de uso.
- Finalidades e bases legais de tratamento.
- Processo para acesso, correção, exportação e exclusão de dados, quando aplicável.
- Retenção de mensagens, arquivos e logs.
- Processo de denúncia e moderação.
- Transparência sobre integrações e processamento por IA.
- Consentimento e indicadores claros para microfone, câmera e compartilhamento de tela.

Não anunciar criptografia de ponta a ponta sem implementar um protocolo próprio validado e testar o ciclo completo de chaves. Criptografia em trânsito e em repouso não equivale a E2EE.

---

# 11. Realtime e experiência de mídia

## 11.1 Separação de serviços

- Supabase Realtime: eventos de aplicação, Presence e Broadcast conforme necessidade.
- PostgreSQL: dados persistentes.
- LiveKit: transmissão de áudio, vídeo e tela.

Não enviar mídia em tempo real pelas tabelas do PostgreSQL ou por eventos genéricos do Supabase.

## 11.2 Controles na interface

A interface de chamada deve permitir, conforme capacidade do SDK:

- Entrar e sair da sala.
- Ligar/desligar microfone.
- Ligar/desligar câmera.
- Iniciar/parar compartilhamento.
- Selecionar dispositivo.
- Ajustar volume por participante.
- Identificar quem está falando.
- Identificar quem transmite.
- Expandir/recolher visualização.
- Exibir estados de conexão, reconexão, erro e permissão negada.

## 11.3 Requisitos de leveza

- Não carregar vídeo ou componentes pesados antes de serem necessários.
- Preferir áudio como padrão.
- Usar qualidade adaptativa quando disponível.
- Evitar renderizações globais causadas por eventos de alta frequência.
- Limitar listeners e subscriptions ao ciclo de vida do componente.
- Encerrar streams e tracks ao sair.
- Não deixar microfone/câmera ativos sem indicação visual.
- Oferecer configuração para reduzir animações e efeitos.

## 11.4 Testes essenciais de mídia

- Um usuário entra e sai.
- Dois usuários conversam.
- Participante perde e recupera conexão.
- Permissão de microfone negada.
- Dispositivo de áudio desconectado.
- Compartilhamento iniciado e encerrado.
- Usuário sem permissão tenta entrar.
- Token expirado.
- Participante bloqueado ou removido.
- Navegador sem suporte a um recurso específico.

---

# 12. Performance, acessibilidade e qualidade

## 12.1 Direção de performance

O Ermis deve funcionar bem em computadores modestos, com atenção a dispositivos com memória limitada e armazenamento lento.

Práticas obrigatórias/recomendadas:

- Code splitting por módulo/rota.
- Lazy loading de painéis e conteúdo pesado.
- Virtualização para listas longas de mensagens quando necessário.
- Paginação por cursor.
- Otimização de imagens e thumbnails.
- Cache adequado de consultas.
- Debounce em pesquisa.
- Evitar polling desnecessário.
- Evitar atualizações de estado de toda a aplicação para eventos locais.
- Limpar subscriptions, timers, tracks e listeners.
- Medir antes de otimizar prematuramente.

## 12.2 Metas provisórias de qualidade

As metas abaixo são objetivos iniciais para orientar testes; devem ser revisadas com medições reais:

- Navegação comum percebida como imediata em condições normais.
- Envio e recebimento de mensagens com baixa latência e sem perda de persistência.
- Home e telas essenciais carregadas sem baixar módulos de voz/IA desnecessários.
- Listas longas sem travamentos perceptíveis.
- Estados de loading, vazio, erro e reconexão sempre definidos.
- Nenhuma falha de permissão pode ser resolvida apenas escondendo um botão.

Não prometer números de latência de mídia sem medir regiões, rede, dispositivo e infraestrutura.

## 12.3 Acessibilidade

- Navegação por teclado.
- Foco visível.
- Labels acessíveis.
- Contraste adequado.
- Estados não comunicados apenas por cor.
- Suporte a redução de movimento.
- Diálogos com foco gerenciado.
- Componentes semânticos.
- Mensagens de erro compreensíveis.

---

# 13. Estratégia de testes

Testes devem acompanhar o desenvolvimento, não ser adiados para o final.

## 13.1 Camadas

### Unitários

Testar funções, validações, regras de estado, parsers, cálculos de permissões e utilitários.

### Integração

Testar serviços, consultas, mutations, policies, migrations e integração com Supabase/LiveKit em ambiente apropriado.

### E2E

Testar jornadas reais em navegador com Playwright.

### Segurança

Testar acesso permitido e negado com múltiplos usuários, roles e memberships.

### Performance

Medir renderização, listas, consumo, rede e comportamento em conexões ruins.

## 13.2 Cenários de teste obrigatórios para o núcleo

- Cadastro e login.
- Recuperação de senha.
- Username duplicado.
- Solicitação de amizade duplicada.
- Aceite e recusa de solicitação.
- Bloqueio e tentativa de contato posterior.
- Conversa sem participante autorizado.
- Envio de mensagem com sessão expirada.
- Consulta de conversa por usuário que não participa.
- Upload acima do limite.
- Arquivo privado acessado por usuário externo.
- Usuário sem permissão tentando enviar mensagem em canal.
- Usuário tentando atribuir a si mesmo cargo superior.
- Realtime duplicando evento ou reconectando.
- Paginação com mensagens chegando durante a navegação.
- Token de mídia expirado ou inválido.

## 13.3 Definition of Done

Uma funcionalidade só é considerada concluída quando:

1. Requisito e comportamento estão documentados.
2. Fluxo principal funciona.
3. Estados de loading, vazio, erro e sucesso foram tratados.
4. Autorização é verificada no backend/banco quando aplicável.
5. Testes relevantes foram criados e executados.
6. Acessibilidade básica foi considerada.
7. Interface funciona nos tamanhos de tela definidos.
8. Não há secrets ou dados sensíveis no código/logs.
9. Documentação e `.env.example` foram atualizados quando necessário.
10. Migration e rollback foram revisados, se houve alteração de banco.
11. Build e checks de CI passam.
12. O comportamento real corresponde aos critérios de aceite.

---

# 14. Estrutura sugerida do repositório

Estrutura inicial proposta para uma aplicação TypeScript modular:

```text
ermis/
├── public/
│ ├── logo/
│ ├── icons/
│ └── assets/
├── src/
│ ├── app/
│ │ ├── routes/
│ │ ├── providers/
│ │ └── layouts/
│ ├── components/
│ │ ├── ui/
│ │ ├── navigation/
│ │ ├── dialogs/
│ │ └── shared/
│ ├── modules/
│ │ ├── identity/
│ │ ├── social/
│ │ ├── messages/
│ │ ├── spaces/
│ │ ├── voice/
│ │ ├── gaming/
│ │ ├── productivity/
│ │ ├── notifications/
│ │ └── intelligence/
│ ├── services/
│ │ ├── supabase/
│ │ ├── livekit/
│ │ └── api/
│ ├── hooks/
│ ├── stores/
│ ├── types/
│ ├── utils/
│ ├── styles/
│ └── assets/
├── supabase/
│ ├── migrations/
│ ├── functions/
│ └── tests/
├── tests/
│ ├── unit/
│ ├── integration/
│ └── e2e/
├── docs/
│ ├── specs/
│ ├── adr/
│ ├── product/
│ └── runbooks/
├── .env.example
├── package.json
└── README.md
```

A árvore acima é conceitual; a IA deve preservar a estrutura existente se o projeto já tiver sido iniciado e propor migração incremental, não reorganização destrutiva automática.

## 14.1 Organização interna de módulo

Exemplo para `messages/`:

```text
modules/messages/
├── components/
│ ├── ChatWindow.tsx
│ ├── MessageBubble.tsx
│ ├── MessageComposer.tsx
│ ├── MessageActions.tsx
│ └── MessageReactions.tsx
├── hooks/
│ ├── useMessages.ts
│ └── useTyping.ts
├── services/
│ └── messageService.ts
├── types/
│ └── message.types.ts
└── index.ts
```

Manter componentes de interface, hooks, acesso a dados e tipos em camadas compreensíveis. Não colocar todas as regras de negócio dentro de componentes React.

---

# 15. Roadmap de implementação

A ordem pode ser ajustada, mas as dependências devem ser respeitadas.

## Fase 0 — Descoberta e validação técnica

- Confirmar visão, MVP e requisitos.
- Definir identidade visual inicial.
- Criar repositório e fluxo Git.
- Prototipar estrutura de navegação.
- Configurar projeto React/TypeScript/Vite.
- Criar projeto Supabase de desenvolvimento.
- Testar autenticação e conexão.
- Fazer spike técnico de LiveKit: entrar em sala, publicar áudio e compartilhar tela.
- Documentar limitações e riscos do navegador/desktop.

**Saída esperada:** base executável, arquitetura inicial aprovada e riscos críticos conhecidos.

## Fase 1 — Design System e aplicação-base

- Tokens de cor, tipografia, espaçamento e radius.
- Componentes básicos.
- Layout global.
- Sidebar e navegação.
- Dark/Light Mode.
- Responsividade básica.
- Estados de carregamento e erro.

**Saída esperada:** shell visual navegável, sem depender de dados reais.

## Fase 2 — Identity

- Auth.
- Perfil.
- Username.
- Avatar.
- Preferências.
- Status básico.
- Proteção de rotas.

**Saída esperada:** contas reais e perfis persistidos.

## Fase 3 — Social

- Busca de usuários.
- Solicitações de amizade.
- Aceite/recusa.
- Bloqueios.
- Lista de amigos e presença básica.

**Saída esperada:** usuários conseguem formar relações sociais.

## Fase 4 — Communication

- Conversas diretas.
- Conversas em grupo.
- Mensagens persistidas.
- Realtime.
- Histórico e paginação.
- Reações, replies e edição conforme prioridade.
- Anexos.
- Notificações básicas.

**Saída esperada:** chat ponta a ponta, autorizado e confiável.

## Fase 5 — Spaces

- Criar Space.
- Participantes e convites.
- Canais.
- Cargos básicos.
- Matriz de permissões.
- RLS e testes negativos.

**Saída esperada:** comunidades funcionais e isoladas por permissão.

## Fase 6 — Realtime de mídia

- Fluxo de token seguro.
- Salas LiveKit.
- Voz.
- Compartilhamento de tela.
- Seleção de dispositivos.
- Reconexão e tratamento de falhas.
- Testes com dispositivos e redes diferentes.

**Saída esperada:** comunicação por mídia estável em cenários validados.

## Fase 7 — Diferenciais

- Focus Rooms.
- Tasks e Kanban.
- Gaming parties e LFG.
- Profile Showcase.
- Universal Search.

**Saída esperada:** recursos que diferenciam o Ermis além do chat.

## Fase 8 — Segurança e preparação do beta

- Revisão de RLS.
- Rate limiting.
- Moderação e denúncias.
- Backups.
- Monitoramento.
- Logs e alertas.
- Testes de carga direcionados.
- Termos e privacidade.
- Teste com usuários convidados.

**Saída esperada:** beta com riscos conhecidos e controles mínimos implementados.

## Fase 9 — Expansão

- IA.
- Integrações de jogos.
- Notes/Knowledge.
- Planos pagos.
- Desktop Tauri.
- Mobile.

**Saída esperada:** evolução baseada em uso real e prioridades validadas.

---

# 16. Deploy, hospedagem e custos

## 16.1 Arquitetura inicial de hospedagem

- **Vercel:** frontend web.
- **Supabase:** Auth, PostgreSQL, Realtime, Storage e Edge Functions.
- **LiveKit Cloud:** mídia em tempo real.
- **GitHub:** código, revisão e automação.
- **Sentry/PostHog/Resend/Cloudflare:** adicionar quando a necessidade estiver clara.

## 16.2 Evolução de infraestrutura

Começar com serviços gerenciados reduz o trabalho operacional. Migrar componentes para infraestrutura própria somente quando:

- houver necessidade comprovada;
- o custo total for favorável;
- existir capacidade para operar, atualizar e monitorar;
- houver estratégia de backup, segurança e recuperação;
- a mudança estiver documentada em ADR.

Redis não é obrigatório no início. Considerar posteriormente para cache, filas, rate limiting distribuído ou coordenação específica.

Cloudflare R2 pode ser avaliado quando o volume de anexos e o custo de transferência justificarem. Não migrar por antecipação.

## 16.3 Custos

Não assumir valores de planos como permanentes. Preços, franquias, limites de usuários, egress, minutos de mídia e armazenamento mudam. Antes de contratar ou estimar custo operacional, consultar a página oficial de preços de cada provedor.

No início, monitorar pelo menos:

- Banco e consultas.
- Storage e tráfego de arquivos.
- Minutos/participantes de voz e vídeo.
- Tráfego de mídia.
- Hosting e funções.
- E-mails transacionais.
- Monitoramento e analytics.

O custo por usuário ativo e por hora de chamada deve ser acompanhado antes de definir planos pagos.

---

# 17. Monetização e modelo de negócio

O modelo inicial proposto é **freemium**, mantendo a experiência social essencial acessível.

## 17.1 Ermis Free

Possíveis recursos:

- Conversas individuais e em grupo.
- Amigos.
- Spaces.
- Canais.
- Chamadas dentro de limites sustentáveis.
- Perfil básico.
- Ferramentas centrais.

## 17.2 Ermis Plus

Possíveis benefícios:

- Personalização ampliada.
- Temas e elementos cosméticos exclusivos.
- Mais opções de perfil.
- Maior capacidade de armazenamento.
- Estatísticas pessoais.
- Recursos adicionais de produtividade.
- Recursos especiais de comunidade.

Não tornar funções essenciais de segurança, privacidade ou comunicação básica dependentes de assinatura.

## 17.3 Ermis Teams

Possível plano para equipes e comunidades profissionais:

- Administração centralizada.
- Gestão de membros.
- Controles adicionais.
- Ferramentas de colaboração.
- Gestão e visibilidade de projetos.
- Suporte e recursos administrativos.

## 17.4 Princípio de precificação

Não definir valores antes de medir custos reais de mídia, armazenamento, tráfego e uso. Evitar prometer uso ilimitado quando o custo operacional é variável.

---

# 18. Riscos e pontos de atenção

| Risco | Consequência | Mitigação inicial |
|---|---|---|
| Escopo excessivo | Projeto cresce sem terminar. | MVP rigoroso e roadmap por prioridade. |
| Mídia em tempo real | Complexidade e custo maiores que chat. | Spike LiveKit antecipado e limites de uso. |
| RLS incorreta | Exposição de dados privados. | Matriz de acesso e testes negativos. |
| Performance em PCs modestos | Interface travada ou pouco adotada. | Code splitting, profiling e testes reais. |
| Dependência de provedores | Custos ou limites inesperados. | Abstrações moderadas e plano de contingência. |
| Notificações excessivas | Usuário silencia ou abandona. | Preferências, agrupamento e controle. |
| Integração externa indisponível | Funcionalidade quebra. | APIs oficiais, fallbacks e integração opcional. |
| IA com acesso excessivo | Risco de privacidade. | Consentimento, escopo mínimo e confirmação. |
| Complexidade de permissões | Bugs de autorização. | Modelo simples inicial e matriz testável. |
| Desktop multiplataforma | Diferenças de captura/áudio. | Prova técnica por sistema operacional. |

---

# 19. Regras para IAs e agentes de desenvolvimento

Esta seção é especialmente importante. O Ermis poderá ser desenvolvido com diferentes IAs. Todas devem agir de forma consistente e preservar a arquitetura.

## 19.1 Papel esperado da IA

A IA deve atuar como engenheira de software e parceira técnica do projeto, não como geradora de código sem contexto. Deve entender a especificação, inspecionar a implementação existente, propor um plano e executar uma entrega delimitada.

## 19.2 Regras obrigatórias

1. **Ler antes de alterar:** consultar esta especificação, README, estrutura do repositório e arquivos relacionados.
2. **Não presumir:** não inventar arquivos, tabelas, variáveis, endpoints, bibliotecas ou funcionalidades já existentes.
3. **Preservar decisões:** não trocar React, Supabase, PostgreSQL, LiveKit ou arquitetura modular sem explicar o motivo e apresentar impacto.
4. **Trabalhar em escopo pequeno:** implementar uma funcionalidade completa por vez, não reescrever o projeto inteiro sem autorização.
5. **Não criar abstração prematura:** preferir código simples e explícito até existir necessidade real.
6. **Segurança primeiro:** nunca expor service role, API secrets, tokens privados ou dados sensíveis.
7. **RLS real:** não tratar esconder botão como autorização. Criar e testar políticas no banco/backend.
8. **Migrations versionadas:** não editar manualmente banco de produção como substituto de migration.
9. **Testar:** executar testes e build aplicáveis; informar exatamente o que não foi executado.
10. **Documentar:** atualizar tipos, contratos, `.env.example`, README, especificações e ADRs conforme impacto.
11. **Ser honesta:** nunca afirmar que algo funciona sem executar ou verificar. Diferenciar implementado, simulado e pendente.
12. **Não instalar dependência por impulso:** justificar bibliotecas novas e verificar manutenção, licença, compatibilidade e tamanho.
13. **Não usar dados mockados como se fossem reais:** mock deve estar identificado e isolado.
14. **Não colocar lógica de negócio inteira na UI:** separar componentes, serviços e regras.
15. **Não fazer mudanças destrutivas silenciosas:** explicar migrações, exclusões e incompatibilidades.
16. **Preservar UX:** todos os estados de loading, vazio, erro, sucesso e reconexão precisam ser considerados.
17. **Não implementar recursos futuros automaticamente:** respeitar a prioridade e o escopo atual.
18. **Solicitar decisão somente quando realmente bloquear o trabalho:** caso contrário, escolher a opção mais conservadora e registrar a suposição.

## 19.3 Formato esperado de resposta da IA após uma tarefa

Ao concluir cada tarefa, a IA deve apresentar:

- **O que foi feito:** resumo objetivo.
- **Arquivos alterados:** lista e propósito.
- **Requisitos atendidos:** IDs relacionados.
- **Banco/API:** migrations, políticas e contratos criados ou alterados.
- **Testes:** comandos executados e resultados reais.
- **Segurança:** como autorização e validação foram tratadas.
- **Pendências:** limitações, riscos ou decisões ainda necessárias.
- **Próxima unidade de trabalho:** uma sugestão coerente, sem ampliar o escopo sem aprovação.

## 19.4 Prompt operacional para enviar a outra IA

O texto abaixo pode ser usado como instrução inicial junto com este arquivo:

> Você está trabalhando no projeto Ermis. Leia integralmente `ERMIS_MASTER_SPEC.md` antes de propor ou alterar qualquer coisa. Esse documento é a especificação-mestre do produto e a referência principal para visão, requisitos, stack, arquitetura, dados, segurança, prioridades e roadmap.
>
> Atue como uma engenheira de software sênior, cuidadosa com arquitetura, segurança, experiência de usuário e manutenção. Não trate a tarefa como geração isolada de código. Primeiro inspecione o repositório e entenda o estado real do projeto. Depois identifique os requisitos afetados, apresente um plano curto e implemente apenas o escopo solicitado.
>
> Respeite o baseline: TypeScript, React, Vite, PostgreSQL/Supabase, Supabase Auth/Realtime/Storage e LiveKit para áudio/vídeo/tela. Não troque tecnologias nem introduza serviços sem justificativa concreta. Não invente arquivos, funções, tabelas, endpoints ou resultados de testes. Não exponha secrets. Não confie apenas no frontend para autorização. Toda alteração de banco deve usar migrations versionadas e políticas de segurança adequadas.
>
> Siga desenvolvimento orientado por especificações: requisito → critérios de aceite → plano → implementação → testes → documentação. Faça entregas pequenas, completas e verificáveis. Se algo estiver ambíguo e não bloquear o trabalho, escolha a alternativa mais conservadora e registre a suposição. Se bloquear, faça uma pergunta objetiva.
>
> Não implemente tudo que aparece no documento de uma vez. Respeite o MVP e a prioridade informada na tarefa atual. Ao terminar, informe o que foi feito, arquivos alterados, requisitos atendidos, testes realmente executados, decisões, limitações e pendências. Nunca diga que uma funcionalidade foi testada se não executou o teste.

---

# 20. Processo Spec-Driven Development (SDD)

## 20.1 Ciclo de desenvolvimento

Cada funcionalidade deve seguir este ciclo:

```text
PROBLEMA / NECESSIDADE
↓
ESPECIFICAÇÃO DO COMPORTAMENTO
↓
REQUISITOS E CRITÉRIOS DE ACEITE
↓
PLANO TÉCNICO E IMPACTO
↓
IMPLEMENTAÇÃO EM ESCOPO PEQUENO
↓
TESTES E VERIFICAÇÃO
↓
DOCUMENTAÇÃO / ADR / ATUALIZAÇÃO DA SPEC
↓
REVISÃO E PRÓXIMA ENTREGA
```

## 20.2 Template de especificação por funcionalidade

Cada funcionalidade relevante deve ter um arquivo em `docs/specs/`, por exemplo `docs/specs/identity-profile.md`.

Modelo:

```markdown
# Nome da funcionalidade

## Status
Draft | Approved | Implemented | Deprecated

## Problema
Qual problema do usuário estamos resolvendo?

## Objetivo
Qual resultado deve existir ao final?

## Fora de escopo
O que esta entrega não pretende fazer?

## Personas e jornada
Quem usa e qual fluxo percorre?

## Requisitos funcionais
- REQ-001: ...
- REQ-002: ...

## Regras de negócio
- Regra 1...
- Regra 2...

## Dados e permissões
Tabelas, campos, relações, RLS e operações permitidas.

## Estados da interface
Loading, vazio, sucesso, erro, indisponível, sem permissão.

## Critérios de aceite
- Dado ... quando ... então ...

## Casos de erro e abuso
- ...

## Dependências
- ...

## Plano de testes
- Unitário...
- Integração...
- E2E...

## Observabilidade
Eventos e erros relevantes, sem dados sensíveis.

## Decisões e dúvidas
- ...
```

## 20.3 Template de ADR

Decisões que afetem arquitetura devem ser documentadas em `docs/adr/`.

```markdown
# ADR-0001: Título da decisão

- Status: Proposed | Accepted | Superseded | Rejected
- Data: YYYY-MM-DD

## Contexto
Qual problema ou necessidade motivou a decisão?

## Decisão
O que foi escolhido?

## Alternativas consideradas
Quais opções foram avaliadas?

## Consequências
Benefícios, custos, riscos e limitações.

## Plano de revisão
Quando ou em que condição reavaliar?
```

## 20.4 Critérios para aprovar uma especificação

Uma spec pode ser considerada pronta para implementação quando:

- O problema é claro.
- Escopo e fora de escopo estão explícitos.
- Requisitos são observáveis e testáveis.
- Regras de negócio não são contraditórias.
- Permissões e dados foram considerados.
- Estados de erro e ausência de dados foram definidos.
- Dependências são conhecidas.
- Critérios de aceite são verificáveis.
- A prioridade está definida.

---

# 21. Critérios gerais de aceite do produto

O Ermis Core poderá ser considerado pronto para beta quando, no mínimo:

1. Um usuário consegue criar conta, entrar, sair e recuperar acesso.
2. Um usuário consegue configurar seu perfil e privacidade básica.
3. Dois usuários conseguem se encontrar e criar uma amizade.
4. Usuários conseguem conversar individualmente e em grupo.
5. Mensagens são persistidas e carregadas novamente após reconexão.
6. Usuários não autorizados não conseguem ler conversas privadas.
7. Usuários conseguem criar e entrar em Spaces.
8. Spaces possuem canais e controle básico de membros/permissões.
9. Políticas RLS foram testadas com diferentes identidades.
10. Uploads respeitam limites e acesso privado.
11. Presença e notificações essenciais funcionam de forma compreensível.
12. O protótipo de voz/tela foi validado tecnicamente; funcionalidades anunciadas estão estáveis no escopo escolhido.
13. Dark e Light Mode são utilizáveis, com contraste adequado.
14. A aplicação possui estados de carregamento, vazio, erro e reconexão.
15. Build e testes essenciais passam no ambiente de integração.
16. Existe monitoramento mínimo e procedimento de backup/recuperação.
17. Termos, privacidade e processo de suporte/moderação estão definidos para o beta.

---

# 22. Questões ainda abertas

As questões abaixo não impedem a visão do produto, mas precisam de decisão antes das fases correspondentes.

## Produto e experiência

- O Ermis será inicialmente uma aplicação web responsiva ou também uma PWA instalável?
- O Discover terá comunidades públicas desde o MVP ou somente convites?
- Qual será a política de username e alteração de username?
- Mensagens poderão ser editadas por quanto tempo?
- Exclusão será soft delete, exclusão definitiva ou política híbrida?
- Haverá confirmação de leitura no MVP?
- Quais limites de arquivos serão aplicados inicialmente?
- Quais estados de presença serão públicos por padrão?

## Spaces e permissões

- Quais permissões serão incluídas no primeiro sistema de cargos?
- Haverá convites por link, código ou ambos?
- Qual será o limite inicial de membros por Space?
- Como funcionará a precedência de permissões por cargo/canal/usuário?

## Realtime

- Chamadas completas entram no primeiro beta ou em uma entrega logo após o chat?
- O primeiro lançamento terá áudio e screen share, ou também vídeo?
- Quais navegadores e sistemas operacionais serão oficialmente suportados?
- Quais limites de participantes serão aplicados por sala e plano?

## Negócio e operação

- O beta será fechado por convite?
- Qual será o limite de uso gratuito?
- Qual região de hospedagem será escolhida considerando latência e legislação?
- Qual orçamento mensal pode ser reservado para infraestrutura?
- Quais métricas serão coletadas e por quanto tempo?

Essas questões devem ser resolvidas no momento em que afetarem uma spec, evitando decisões prematuras sem contexto.

---

# 23. Glossário

| Termo | Significado no Ermis |
|---|---|
| User / Profile | Conta autenticada e identidade pública do usuário. |
| Friendship | Relação de amizade entre dois usuários. |
| Conversation | Conversa privada individual ou em grupo. |
| Message | Conteúdo persistente enviado em conversa ou canal. |
| Space | Comunidade, equipe ou ambiente colaborativo. |
| Channel | Área dentro de um Space, como texto ou voz. |
| Role | Conjunto de permissões atribuído a membros. |
| Presence | Estado temporário de disponibilidade/conexão. |
| Broadcast | Evento em tempo real sem necessidade de persistência. |
| Focus Room | Sala colaborativa de concentração. |
| Party | Grupo de jogadores reunidos para uma atividade. |
| LFG | Looking for Group: busca de pessoas para jogar. |
| RLS | Controle de acesso a linhas no PostgreSQL. |
| SFU | Selective Forwarding Unit, arquitetura de encaminhamento de mídia. |
| ADR | Registro de decisão arquitetural. |
| SDD | Desenvolvimento orientado por especificações. |

---

# 24. Referências oficiais para validação técnica

Antes de implementar ou contratar serviços, verificar documentação e preços oficiais atualizados. Estas referências são pontos de partida, não substituem revisão de versão:

- React: https://react.dev/
- TypeScript: https://www.typescriptlang.org/docs/
- Vite: https://vite.dev/guide/
- Tailwind CSS: https://tailwindcss.com/docs
- Supabase: https://supabase.com/docs
- Supabase Auth: https://supabase.com/docs/guides/auth
- Supabase Realtime: https://supabase.com/docs/guides/realtime
- Supabase Storage: https://supabase.com/docs/guides/storage
- Supabase Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
- LiveKit: https://docs.livekit.io/
- WebRTC: https://webrtc.org/
- Tauri: https://tauri.app/
- Vercel: https://vercel.com/docs
- PostgreSQL: https://www.postgresql.org/docs/
- Playwright: https://playwright.dev/docs/intro
- Vitest: https://vitest.dev/guide/

---

# 25. Declaração final do produto

O Ermis deve ser construído como um ambiente digital coeso, no qual comunicação, comunidade, jogos e produtividade fazem parte da mesma experiência.

A prioridade não é acumular funcionalidades. É construir um núcleo muito bem feito: identidade, amizades, conversas, Spaces, permissões e comunicação em tempo real. Em cima desse núcleo, o produto poderá evoluir para foco, projetos, gaming, inteligência e ferramentas avançadas.

A qualidade visual deve ser premium, mas a arquitetura precisa ser simples o suficiente para evoluir. A experiência deve ser poderosa, mas leve. A plataforma deve conectar pessoas, mas respeitar sua privacidade. A tecnologia deve servir ao produto, não virar complexidade sem benefício.

**Ermis — Connect. Create. Achieve.**

**Este documento é o ponto de partida. Toda implementação deve transformar requisitos explícitos em comportamento real, testado, seguro e documentado.**