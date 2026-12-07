# orquestra

Marketplace de mods para o Claude Code com dois plugins que trabalham juntos:

- **context-zone**: painel "Zona de contexto" ao lado do chat. Mostra quantos agentes existem e quantos estão rodando, os tokens totais e os do orquestrador, um gráfico do contexto do orquestrador e a árvore de delegação (subagentes dentro de subagentes), com uma barra de tokens por agente e o papel de cada um. Verde até 300k tokens (zona de genialidade), amarelo de 300k a 400k, vermelho acima de 400k. `/context-zone` reabre o painel e também escreve um resumo no chat, útil onde o app não mostra painéis.
- **agent-loop**: os subagentes `batedor` (Haiku + Gemini Hydrogen via `agy`, busca), `conselheiro` (Opus, advisor/planos), `implementador` e `revisor` (Sonnet) e `critico` (Opus), e a skill `/agent-loop <tarefa>`. O orquestrador quebra a tarefa em passos com critérios de aceite. Cada passo passa por implementador → revisor → crítico; se o crítico reprovar, um implementador novo (com contexto limpo) recebe só a lista de correções. São no máximo 3 rodadas por passo. Em repositórios git, cada passo aprovado vai para o stage (`git add -A`, sem commit), para que revisor e crítico vejam com `git diff` só o que a rodada mudou.

## Instalação

No prompt de uma sessão do Claude Code no terminal:

```
/plugin install context-zone --marketplace lncitador/orquestra
/plugin install agent-loop --marketplace lncitador/orquestra
```

Responda `y` para adicionar o marketplace e escolha o escopo (Enter = usuário).

Pelo shell:

```
claude plugin install context-zone --marketplace lncitador/orquestra
claude plugin install agent-loop --marketplace lncitador/orquestra
```

No app desktop, onde `/plugin` não funciona: clique em + ao lado da caixa do prompt, depois Plugins, Add marketplace com `lncitador/orquestra` e Add plugin.

Se o repositório for privado, só instala para quem tem acesso a ele no GitHub e já tem uma credencial git para github.com na máquina (chave SSH, ou `gh auth login` seguido de `gh auth setup-git`).

## Bot Maestro (Orca)

`bots/maestro-export/` é um bot pronto para o [Orca](https://github.com/stablyai/orca): recebe tarefas no chat (`no <repo>: <tarefa>`), escreve um spec com critérios de aceite e dispara um worker `claude` (Sonnet) num worktree novo rodando `/agent-loop`. Ele lê só o relatório do crítico e responde com passo · rodadas · veredito e o pico de tokens.

Camadas de modelo:

| papel | modelo |
|---|---|
| batedor (busca) | Haiku + Gemini Hydrogen via `agy` (Antigravity) |
| worker, implementador, revisor | Sonnet |
| conselheiro (advisor), crítico | Opus, esforço alto |

Para instalar (clona o repo em `~/.orquestra`, instala/atualiza os plugins):

```
curl -fsSL https://raw.githubusercontent.com/lncitador/orquestra/main/bots/install.sh | sh
```

Depois, no Orca: **New bot → Import → another app** → pasta `~/.orquestra/bots/maestro-export` → aprove o plano.
O repositório é a fonte do bot: para atualizar, rode o script de novo.

Opcional: Antigravity CLI (`agy`) logado, para o batedor buscar com o Gemini Hydrogen sem gastar cota do Claude.

## Uso

```
/agent-loop adicionar paginação na API de usuários com testes
```

Acompanhe o consumo de cada agente no painel "Zona de contexto".
