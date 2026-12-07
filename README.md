# orquestra

Marketplace de mods para o Claude Code com dois plugins que trabalham juntos:

- **context-zone**: painel "Zona de contexto" ao lado do chat. Mostra quantos agentes existem e quantos estão rodando, os tokens totais e os do orquestrador, um gráfico do contexto do orquestrador e a árvore de delegação (subagentes dentro de subagentes), com uma barra de tokens por agente e o papel de cada um. Verde até 300k tokens (zona de genialidade), amarelo de 300k a 400k, vermelho acima de 400k. `/context-zone` reabre o painel e também escreve um resumo no chat, útil onde o app não mostra painéis.
- **agent-loop**: os subagentes `implementador`, `revisor` e `critico`, e a skill `/agent-loop <tarefa>`. O orquestrador quebra a tarefa em passos com critérios de aceite. Cada passo passa por implementador → revisor → crítico; se o crítico reprovar, um implementador novo (com contexto limpo) recebe só a lista de correções. São no máximo 3 rodadas por passo. Em repositórios git, cada passo aprovado vai para o stage (`git add -A`, sem commit), para que revisor e crítico vejam com `git diff` só o que a rodada mudou.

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

## Uso

```
/agent-loop adicionar paginação na API de usuários com testes
```

Acompanhe o consumo de cada agente no painel "Zona de contexto".
