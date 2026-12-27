---
name: despachar-loop
description: Como transformar um pedido do dono em spec com critérios de aceite e disparar um worker Orca que executa /agent-loop num worktree novo. Use sempre que chegar uma tarefa de código.
---

# Despachar uma tarefa para o agent-loop

## 1. Resolver o repo (barato)

- `orca repo list` → pegue o nome exato. Leia memory/repos.md: convenções, comandos de teste, base branch.
- Não abra código. Se precisar saber onde algo fica (para "Caminhos prováveis") ou qual o comando de teste, e `agy` existir (`command -v agy`), pergunte ao Gemini Hydrogen (cota Antigravity, não gasta Claude), na raiz do repo; sem `agy`, deixe "Caminhos prováveis" vazio e o batedor do worker acha:
  `cd <caminho do repo> && agy --model gemini-4-hydrogen-low --mode plan --sandbox --dangerously-skip-permissions -p "<pergunta>. Só leitura. Responda com caminho:linha, no máximo 8 linhas."`
  Use o que vier só como pista no spec ("prováveis"); quem confirma é o batedor do worker.

## 2. Escrever o spec

Salve em `runs/<AAAA-MM-DD>-<slug>.md` (pasta do bot) com este formato:

```
/agent-loop <tarefa em uma frase>

Contexto: <por que, de onde veio (issue/PR/link), 1–3 linhas>
Caminhos prováveis: <arquivos/pastas, se o dono citou ou a memória sabe>
Critérios de aceite (globais):
- <verificável: teste passa, comando X retorna Y, endpoint responde Z>
- ...
Checagens: <comando de teste/lint do repo, de memory/repos.md>
Fora de escopo: <o que não mexer>
Modelos: use agent-loop:batedor para toda busca e agent-loop:conselheiro para planejar se a tarefa tiver mais de ~4 passos ou risco.
Regras: deixe passos aprovados no stage (git add -A). Sem commit, sem push.
Ao terminar: worker_done com o relatório final da skill agent-loop (tabela passo · rodadas · veredito · arquivos, pendências) e o pico de tokens do orquestrador visto no /context-zone.
```

Critério bom = alguém de fora consegue checar sem perguntar. "Código limpo" não é critério.

## 3. Disparar

Padrão é sempre Claude. Só se o dono disser que o Claude está sem cota: `--agent antigravity --model gemini-4-neon-high` (sem `--effort`), e o spec manda seguir `loop-antigravity.md` desta pasta em vez de `/agent-loop`.

```
orca orchestration worker-start \
  --spec-file runs/<arquivo>.md \
  --agent claude \
  --model sonnet --effort medium \
  --repo name:<repo> \
  --worktree new-top-level \
  --name loop-<slug> \
  --task-title "<tarefa curta>" \
  --setup inherit \
  --keep-open --json
```

- Camadas: o worker (orquestrador) roda em Sonnet/medium. Dentro dele o agent-loop usa batedor (Haiku + Hydrogen) para buscar, implementador/revisor em Sonnet, conselheiro e crítico em Opus/high. Tarefa que o dono marcar como "difícil" → `--effort high` no worker; não troque o worker para Opus.
- `--keep-open`: o dono pode abrir o worktree e ver o painel Zona de contexto depois.
- Repo PHP gerenciado pelo lerd: diga no spec "use a ferramenta worktree do lerd se precisar de banco/domínio" — mas o worktree já vem do Orca.
- Guarde o `dispatch_id` e o nome do worktree em memory/runs.md:
  `- AAAA-MM-DD <repo> loop-<slug> dispatch:<id> — rodando — <tarefa curta>`
- Avise o dono em 1 linha: "Disparei loop-<slug> no <repo>. Te aviso quando o crítico fechar."

## Revisão cruzada (Claude implementou → Antigravity)

Sem `agy` (`command -v agy`), pule esta seção. Sem worker Orca separado para isso. Inclua no spec, depois de todos os passos aprovados:

```
Revisão cruzada: UMA sessão, no fim, só sobre o diff.
git diff --merge-base origin/<base> > review.diff
agy --model gemini-4-neon-high --mode plan --sandbox -p 'Revisão cega, só leitura, sem comandos de terminal. Leia review.diff e os critérios: <critérios>. Abra outro arquivo só para confirmar uma falha suspeita. Liste falhas concretas (arquivo:linha, severidade) e termine com VEREDITO: APROVADO ou REPROVADO.'
Apague review.diff. Falha alta/média: corrija e confira com o crítico Claude. Segunda sessão agy só se houve falha alta, e só sobre o diff da correção.
```

Smoke test é checagem do worker Claude, nunca da sessão agy.

## 4. Enquanto roda

- Não fique lendo a saída do worker. O Orca te acorda no worker_done ou quando o worker fizer `ask`.
- Worker perguntou (`ask`): responda com `orca orchestration reply` se a resposta está no pedido/memória; senão repasse ao dono, curto, e espere.
- Dono pede status: `orca orchestration worker-show --dispatch <id>` (não `worker-read`, salvo se ele pedir detalhe).
- Dono pede parar: `orca orchestration worker-stop`.
