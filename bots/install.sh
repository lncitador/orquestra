#!/bin/sh
# Instala o Maestro (bot do Orca) a partir do repositório orquestra.
# Uso: curl -fsSL https://raw.githubusercontent.com/lncitador/orquestra/main/bots/install.sh | sh
set -e

DIR="${ORQUESTRA_DIR:-$HOME/.orquestra}"

if [ -d "$DIR/.git" ]; then
  git -C "$DIR" pull -q --ff-only
else
  git clone -q https://github.com/lncitador/orquestra.git "$DIR"
fi

if command -v claude >/dev/null 2>&1; then
  claude plugin install agent-loop --marketplace lncitador/orquestra >/dev/null 2>&1 \
    || claude plugin update agent-loop@orquestra >/dev/null 2>&1 || true
  claude plugin install context-zone --marketplace lncitador/orquestra >/dev/null 2>&1 \
    || claude plugin update context-zone@orquestra >/dev/null 2>&1 || true
  echo "Plugins agent-loop e context-zone instalados/atualizados."
else
  echo "Aviso: 'claude' não encontrado. Instale o Claude Code e rode este script de novo."
fi

command -v agy >/dev/null 2>&1 \
  && echo "agy encontrado: buscas com Gemini Hydrogen ativas." \
  || echo "agy não encontrado (opcional): buscas usam só Haiku + Grep."

cat <<MSG

Pronto. Agora no Orca:
  New bot -> Import -> another app -> escolha a pasta:
  $DIR/bots/maestro-export

Para atualizar depois: rode este script de novo (git pull + plugin update).
MSG
