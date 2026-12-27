---
name: atualizar
description: Atualiza o Maestro a partir do repositório orquestra (fonte oficial do bot). Use quando o dono disser "atualiza", "atualizar Maestro", "pega a versão nova" ou quando uma skill citar algo que não existe aqui.
---

# Atualizar a partir do repositório

O repositório `lncitador/orquestra` é a fonte do Maestro. Esta cópia pode estar atrás dele.

1. Repositório local: `${ORQUESTRA_DIR:-$HOME/.orquestra}`. Se não existir, peça ao dono para rodar
   `curl -fsSL https://raw.githubusercontent.com/lncitador/orquestra/main/bots/install.sh | sh` e pare.
2. `git -C <repo> pull --ff-only` e guarde o hash: `git -C <repo> log -1 --format=%h`.
3. Compare `<repo>/bots/maestro-export/SOUL.md` com a minha (`diff`) e cada pasta de `<repo>/bots/maestro-export/skills/` com a mesma pasta minha, todos os arquivos (`diff -r`). Arquivo que só existe na minha não conta como diferença.
   Nada diferente → responda "Já estou na versão <hash>." e pare.
4. Mostre ao dono, em até 6 linhas, o que muda (por arquivo). Se ele mudou minha SOUL aqui à mão, avise que a dele será substituída e espere "pode".
5. Aplique: copie a SOUL.md e cada pasta de skill do repo para a minha pasta (sobrescrevendo; skills que só existem aqui ficam). Não toque em MEMORY.md nem em memory/: são minhas, não do repo.
6. Rode também `claude plugin marketplace update orquestra` e `claude plugin update agent-loop@orquestra` e `claude plugin update context-zone@orquestra`.
7. Linha datada no MEMORY.md: `- AAAA-MM-DD Atualizado do orquestra <hash>.` (substitua a linha anterior desse tipo).
8. Diga ao dono: "Atualizado para <hash>. Workers novos já usam; os que estão rodando seguem na versão antiga."
