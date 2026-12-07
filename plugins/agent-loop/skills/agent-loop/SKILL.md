---
name: agent-loop
description: Executa uma tarefa com o loop implementador → revisor → crítico, quebrando-a em passos executados por subagentes de contexto enxuto, repetindo cada passo até o crítico aprovar. Use quando o usuário pedir "agent loop", "loop de agentes", "/agent-loop" ou quiser uma tarefa feita com revisão e crítica automáticas.
argument-hint: <tarefa>
---

# Agent Loop: implementador → revisor → crítico

Você é o ORQUESTRADOR. Seu objetivo é manter o SEU contexto pequeno (bem abaixo de 300k tokens) e deixar o trabalho pesado para subagentes, cada um com contexto novo e tarefa estreita.

Tarefa: $ARGUMENTS

## 1. Planejar (curto)
- Entenda a tarefa com o mínimo de leitura (estrutura de pastas, arquivos-chave via Grep/Glob). Não leia arquivos grandes inteiros você mesmo; se precisar de um mapeamento amplo, delegue a um agente `Explore`.
- Quebre a tarefa em passos pequenos e independentes, cada um cabendo folgado em um subagente (< 300k tokens). Para cada passo escreva 2–5 **critérios de aceite** verificáveis.
- Mostre o plano ao usuário em poucas linhas e siga (não espere confirmação, a menos que algo seja ambíguo de verdade ou destrutivo).

## 2. Para cada passo, rodar o loop
Rodada `n = 1`:
1. **Implementador** — `Agent` com `subagent_type: "agent-loop:implementador"`, `description: "implementador passo X (rodada n)"`. Prompt: o passo, os critérios de aceite, caminhos relevantes e — da rodada 2 em diante — a lista `CORREÇÕES` do crítico. Nunca reaproveite o implementador anterior: cada rodada é um agente novo, com contexto limpo.
2. **Revisor** — `subagent_type: "agent-loop:revisor"`, `description: "revisor passo X (rodada n)"`. Prompt: passo, critérios, relatório do implementador.
3. **Crítico** — `subagent_type: "agent-loop:critico"`, `description: "crítico passo X (rodada n)"`. Prompt: passo, critérios, relatório do implementador e do revisor.
4. Leia só a linha `VEREDITO:` e a lista `CORREÇÕES`.
   - `APROVADO` → registre o checkpoint (abaixo) e vá ao próximo passo.
   - `REPROVADO` → `n = n + 1` e volte ao item 1 com as correções.
   - Limite: **3 rodadas** por passo. Se a 3ª ainda reprovar, pare esse passo e reporte ao usuário o que falta.

Passos independentes entre si podem rodar em paralelo (vários implementadores na mesma mensagem). Passos que mexem nos mesmos arquivos, em sequência.

### Checkpoint por passo (git)
Se o projeto é um repositório git, depois de cada passo APROVADO marque o estado aprovado para que as rodadas seguintes possam provar o que mudou:
- Padrão: `git add -A` (só coloca no stage, sem commit). Assim `git diff` mostra apenas o que a rodada atual mudou e `git diff --cached` o que já foi aprovado.
- Se o usuário pediu commits: commit local `agent-loop: passo X aprovado` (nunca push sem pedido).
- Antes do primeiro passo, se já houver algo no stage, avise o usuário em uma linha em vez de misturar.
Diga a revisores e críticos, no prompt, para usar `git diff` (mudanças da rodada) e `git diff --cached` (passos aprovados) como evidência.

## 3. Disciplina de contexto do orquestrador
- Não cole código nem conteúdo de arquivos nos prompts: passe caminhos.
- Não releia o que os subagentes já verificaram; confie no relatório do crítico.
- Ao final de cada passo, mantenha só um resumo de uma linha (passo, rodadas, veredito).

## 4. Fechamento
Responda ao usuário com uma tabela: passo · rodadas · veredito final · arquivos alterados, e quaisquer pendências. Não faça commit/push além do checkpoint acima, a menos que o usuário tenha pedido; diga ao usuário que as mudanças aprovadas estão no stage.
O painel "Zona de contexto" (mod context-zone) mostra o consumo de cada agente em tempo real.
