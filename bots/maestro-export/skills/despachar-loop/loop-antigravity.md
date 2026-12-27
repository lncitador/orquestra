# Loop implementador → revisor sem Claude

Use quando o worker é `antigravity` (cota do Claude baixa). Ele não tem /agent-loop nem os subagentes; faça o mesmo ciclo assim:
1. Planeje passos pequenos, cada um com 2 a 5 critérios verificáveis. Guarde o plano fora do git.
2. Implemente UM passo, teste primeiro. Rode as checagens do passo.
3. Revisor: UMA sessão nova e cega por passo (sem crítico separado). Grave `git diff` do passo em `review.diff` e rode:
   `agy --model gemini-helium-high --mode plan --sandbox -p '<critérios do passo>. Leia review.diff; abra outro arquivo só para confirmar uma falha suspeita. Falhas concretas com arquivo:linha, depois VEREDITO: APROVADO ou REPROVADO.'`
4. Reprovado: corrija; a rodada 2 recebe só as falhas e o diff da correção. Reprovado de novo: pare e pergunte com `ask`.
5. Aprovado: apague `review.diff`, `git add` dos arquivos do passo e siga.
Nunca aprove o próprio trabalho sem a sessão 3. Busca barata: `--model gemini-4-hydrogen-low`. Não chame `claude` nem agentes Claude.
No fim, só se houve mais de um passo: uma revisão cega do diff inteiro com helium-high antes de entregar. `helium-xhigh` só em mudança de segurança, dinheiro ou dados.

## Cotas do Antigravity (vistas com `agy usage`)
São duas, separadas: "Gemini Models" e "Claude and GPT models". A segunda NÃO é a assinatura Claude do dono; pode usar, sempre por `agy`. Nunca o comando `claude`.
- Gemini esgotado: confira `agy models`; sem modelo da outra cota listado, deixe o pronto no stage e avise com `ask`.
- No máximo um worker pesado por cota ao mesmo tempo: vários em paralelo esgotam rápido a janela de 5 horas.
- Revisão final do diff inteiro com a família que NÃO implementou, quando a cota dela permitir.
- Antes de começar um passo, `agy usage`. Abaixo de 10%, deixe o que está pronto no stage e avise com `ask`.
