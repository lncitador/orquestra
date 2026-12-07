import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { AgentRec, Role, Snapshot } from '../types'

const PANE = 'context-zone'
const OK = 300_000 // até aqui: zona de genialidade
const WARN = 400_000 // 300k–400k: alerta; acima: crítico
const SPARK = '▁▂▃▄▅▆▇█'

const empty: Snapshot = { mainTokens: 0, mainWindow: 0, agents: [], history: [], at: 0 }
const snap = atom({ plugin: 'context-zone', key: 'snap' } as const, empty, { shape: 'snap-1' })

const roleOf = (text: string): Role => {
  const t = text.toLowerCase()
  if (/conselh|advis/.test(t)) return 'conselheiro'
  if (/batedor|scout|explore|busca/.test(t)) return 'batedor'
  if (/cr[ií]tic|critic/.test(t)) return 'crítico'
  if (/revis|review/.test(t)) return 'revisor'
  if (/port[aã]o|gate/.test(t)) return 'portão'
  if (/implement|build|fix|code/.test(t)) return 'implementador'
  return 'agente'
}

const zone = (n: number) => (n >= WARN ? 'error' : n >= OK ? 'warning' : 'success')
const k = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : `${Math.round(n / 1e3)}k`)
const bar = (n: number, w: number, width = 16) => {
  const full = Math.max(0, Math.min(width, Math.round((n / Math.max(w, WARN)) * width)))
  return '█'.repeat(full) + '░'.repeat(width - full)
}
const spark = (xs: number[]) => {
  const max = Math.max(WARN, ...xs)
  return xs.map(x => SPARK[Math.min(7, Math.floor((x / max) * 8))]).join('')
}
const isLive = (s: string) => s === 'running' || s === 'pending' || s === 'waiting'

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'context-zone', description: 'Abre o painel de janela de contexto dos agentes' })
    void $.ui.open({ id: PANE, title: 'Zona de contexto' })

    const poll = async () => {
      const [agents, usage] = await Promise.all([$.agent.list(), $.session.usage()])
      await update($, snap, prev => {
        const byId = new Map(prev.agents.map(a => [a.id, a]))
        for (const a of agents) {
          const old = byId.get(a.id)
          byId.set(a.id, {
            id: a.id,
            parentId: a.parentId,
            description: a.description,
            type: a.type,
            role: roleOf(`${a.type} ${a.description} ${a.name ?? ''}`),
            status: a.status,
            tokens: a.tokenCount,
            peak: Math.max(old?.peak ?? 0, a.tokenCount),
            window: a.contextWindowSize ?? 0,
            startTime: a.startTime,
          })
        }
        // Agentes que sumiram da lista ficam como concluídos com o pico registrado.
        const live = new Set(agents.map(a => a.id))
        const list = [...byId.values()].map(a =>
          live.has(a.id) || !isLive(a.status) ? a : { ...a, status: 'completed' },
        )
        const mainTokens = usage.context.tokens ?? 0
        return {
          mainTokens,
          mainWindow: usage.context.window,
          agents: list.slice(-300),
          history: [...prev.history, mainTokens].slice(-40),
          at: Date.now(),
        }
      })
    }
    void poll()
    $.clock.every(3000, () => void poll().catch(() => {}))

    return next(e)
  })

  on('command.run', { command: 'context-zone' }, async $ => {
    const { isPlaced } = await $.ui.open({ id: PANE, title: 'Zona de contexto' })
    const s = await read($, snap)
    const running = s.agents.filter(a => isLive(a.status)).length
    const total = s.mainTokens + s.agents.reduce((n, a) => n + a.peak, 0)
    const mark = (n: number) => (n >= WARN ? '🔴' : n >= OK ? '🟡' : '🟢')
    const icon = (st: string) => (isLive(st) ? '●' : st === 'failed' || st === 'killed' ? '✗' : '✓')
    const lines = [
      `${s.agents.length} agentes · ${running} rodando · ${k(total)} tokens · orquestrador ${k(s.mainTokens)}`,
      `${mark(s.mainTokens)} ${bar(s.mainTokens, s.mainWindow)} ${k(s.mainTokens).padStart(5)} orquestrador`,
      ...[...s.agents]
        .sort((x, y) => x.startTime - y.startTime)
        .map(a => `${mark(a.peak)} ${bar(a.peak, a.window)} ${k(a.peak).padStart(5)} ${icon(a.status)} [${a.role}] ${a.description.slice(0, 40)}`),
    ]
    const head = isPlaced ? 'Painel aberto ao lado do chat. Resumo:' : 'Este app não mostra o painel agora. Resumo:'
    return { text: `${head}\n${lines.join('\n')}` }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const s = await read($, snap)
    const running = s.agents.filter(a => isLive(a.status)).length
    const total = s.mainTokens + s.agents.reduce((n, a) => n + a.peak, 0)
    const overflow = s.agents.filter(a => a.peak >= OK).length

    // Árvore: filhos agrupados por pai (subagentes dentro de subagentes).
    const kids = new Map<string, AgentRec[]>()
    for (const a of s.agents) {
      const p = a.parentId && s.agents.some(b => b.id === a.parentId) ? a.parentId : '__main'
      kids.set(p, [...(kids.get(p) ?? []), a])
    }
    const rows: { a: AgentRec; depth: number }[] = []
    const walk = (p: string, depth: number) => {
      for (const a of (kids.get(p) ?? []).sort((x, y) => x.startTime - y.startTime)) {
        rows.push({ a, depth })
        walk(a.id, depth + 1)
      }
    }
    walk('__main', 1)
    const room = Math.max(3, (e.viewport?.rows ?? 30) - 14)

    return (
      <Box flexDirection="column">
        <Text bold>
          {s.agents.length} agentes · {running} rodando · {k(total)} tokens · orquestrador {k(s.mainTokens)}
        </Text>
        <Text color={overflow ? 'warning' : 'success'}>
          {overflow ? `⚠ ${overflow} agente(s) saíram da zona de genialidade (>300k)` : '✓ Todos dentro da zona de genialidade (≤300k)'}
        </Text>
        <Text> </Text>
        <Text dimColor>Contexto do orquestrador (últimas leituras)</Text>
        <Text color={zone(s.mainTokens)}>{spark(s.history) || '—'}</Text>
        <Text> </Text>
        <Text dimColor>Delegação</Text>
        <Text>
          <Text color={zone(s.mainTokens)}>{bar(s.mainTokens, s.mainWindow)}</Text> {k(s.mainTokens).padStart(5)} orquestrador
        </Text>
        {rows.length === 0 && <Text dimColor>  Nenhum subagente ainda.</Text>}
        {rows.slice(-room).map(({ a, depth }) => (
          <Text dimColor={!isLive(a.status)}>
            <Text color={zone(a.peak)}>{bar(a.peak, a.window)}</Text> {k(a.peak).padStart(5)}{' '}
            {'  '.repeat(depth - 1)}
            {depth > 1 ? '└ ' : ''}
            {isLive(a.status) ? '●' : a.status === 'failed' || a.status === 'killed' ? '✗' : '✓'} [{a.role}]{' '}
            {a.description.slice(0, 40)}
          </Text>
        ))}
        <Text> </Text>
        <Text dimColor>verde ≤300k · amarelo 300–400k · vermelho &gt;400k</Text>
      </Box>
    )
  })
}
