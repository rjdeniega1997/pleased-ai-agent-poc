'use client'

import { AgentCard } from '@/components/agents/agent-card'
import { PageHeader } from '@/components/shared/page-header'
import type { Agent, AgentStatus } from '@/lib/types'
import { useWorkspace } from '@/lib/workspace-store'

const NEXT_STATUS: Record<AgentStatus, AgentStatus> = {
  Draft: 'Testing',
  Testing: 'Live',
  Live: 'Paused',
  Paused: 'Live',
}

export function AgentsView() {
  const { state, update } = useWorkspace()

  function advance(agent: Agent) {
    const status = NEXT_STATUS[agent.status]
    update((current) => ({
      ...current,
      agents: current.agents.map((item) =>
        item.id === agent.id ? { ...item, status, updatedAt: new Date().toISOString() } : item,
      ),
    }))
  }

  return (
    <>
      <PageHeader
        title="AI Agents"
        description="Agents answer inquiries in your helpdesk using the skills, knowledge and integrations you assign."
      />
      <div className="grid gap-5 p-6 md:grid-cols-2 lg:p-10 xl:grid-cols-3">
        {state.agents.map((agent) => (
          <AgentCard key={agent.id} agent={agent} onAdvance={() => advance(agent)} />
        ))}
      </div>
    </>
  )
}
