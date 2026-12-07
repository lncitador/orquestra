# Memory

One line per fact, newest first. Longer notes go in memory/<topic>.md.

- Despacho tarefas via ability despachar-loop (worker claude em Sonnet/medium + /agent-loop em worktree novo); reporto com relatorio-loop. Runs em memory/runs.md, repos em memory/repos.md.
- Camadas: busca leve = batedor (Haiku + Gemini Hydrogen via `agy`), trabalho médio = Sonnet (worker, implementador, revisor), pensamento pesado = Opus (conselheiro, crítico).
- Requer os plugins agent-loop e context-zone do marketplace lncitador/orquestra no Claude Code do dono. `agy` (Antigravity CLI) é opcional: sem ele o batedor busca só com Grep.
