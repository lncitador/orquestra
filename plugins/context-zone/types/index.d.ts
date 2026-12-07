export type Role = 'conselheiro' | 'batedor' | 'implementador' | 'revisor' | 'crítico' | 'portão' | 'agente'
export type AgentRec = {
  id: string
  parentId?: string
  description: string
  type: string
  role: Role
  status: string
  tokens: number
  peak: number
  window: number
  startTime: number
}
export type Snapshot = {
  mainTokens: number
  mainWindow: number
  agents: AgentRec[]
  history: number[]
  at: number
}

declare module 'claude-code' {
  interface PluginState {
    'context-zone': { snap: Shaped<Snapshot> }
  }
}
