---
name: relatorio-loop
description: Como ler o resultado de um worker agent-loop e reportar ao dono de forma curta. Use quando um worker terminar (worker_done) ou falhar.
---

# Reportar um loop terminado

## Ler

- Leia só o relatório que veio no worker_done. Não rode `git diff` nem abra arquivo: o crítico já verificou.
- Exceção: relatório incompleto ou ausente → `orca orchestration worker-read --dispatch <id>` com limite pequeno, só o final.

## Responder aqui

```
✅|⚠️|❌ <repo> · loop-<slug> — <tarefa curta>

| passo | rodadas | veredito | arquivos |
|---|---|---|---|
| ... | ... | ... | ... |

Pendências: <lista ou "nenhuma">
Contexto: orquestrador pico ~<N>k · agentes <M> · <zona verde/amarela/vermelha>
Onde: worktree loop-<slug>, mudanças no stage (sem commit).
Próximo: <revisar e commitar | aprovar pendência X | rodar de novo com Y>
```

- ✅ tudo aprovado · ⚠️ algum passo bateu 3 rodadas · ❌ worker falhou/parou.
- Orquestrador do worker acima de 300k → diga e sugira quebrar a tarefa em duas na próxima.

## Lembrar

- Atualize a linha do run em memory/runs.md: `— rodando —` vira `— ✅ 3 passos, 5 rodadas, pico 180k —` (ou ⚠️/❌ + motivo).
- Aprendeu algo durável do repo (comando de teste certo, pasta que sempre quebra, convenção)? Uma linha datada em memory/repos.md.
- Nada de commit/push/PR. Se o dono pedir commit: commit local no worktree com mensagem convencional, sem linha de coautoria/IA; push só com pedido explícito.
