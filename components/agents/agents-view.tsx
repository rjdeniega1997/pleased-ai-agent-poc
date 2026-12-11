'use client'

import { PageHeader } from '@/components/shared/page-header'
import { Metric } from '@/components/shared/stat-card'
import { AGENT_TONE, StatusPill } from '@/components/shared/status-pill'
import { Button } from '@/components/ui/button'
import type { Agent, AgentStatus } from '@/lib/types'
import { useWorkspace } from '@/lib/workspace-store'

const NEXT_STATUS: Record<AgentStatus, AgentStatus> = {
  Draft: 'Testing',
  Testing: 'Live',
  Live: 'Paused',
  Paused: 'Live',
}

const ACTION_LABEL: Record<AgentStatus, string> = {
  Draft: 'Start testing',
  Testing: 'Go live',
  Live: 'Pause',
  Paused: 'Resume',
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
      <div className="grid gap-4 p-6 md:grid-cols-2 lg:p-10 xl:grid-cols-3">
        {state.agents.map((agent) => (
          <article key={agent.id} className="flex flex-col gap-5 rounded-xl border border-border bg-card p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-semibold leading-snug">{agent.name}</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">{agent.role}</p>
              </div>
              <StatusPill tone={AGENT_TONE[agent.status]}>{agent.status}</StatusPill>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">{agent.description}</p>
            <dl className="grid grid-cols-3 gap-3">
              <Metric label="Skills" value={agent.skillIds.length} />
              <Metric label="Knowledge" value={agent.knowledgeIds.length} />
              <Metric label="Integrations" value={agent.integrationIds.length} />
            </dl>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {agent.helpdesks.join(', ')} · {agent.tone} tone · min. confidence {agent.guardrails.minConfidence}%
            </p>
            <Button
              variant={agent.status === 'Live' ? 'outline' : 'default'}
              size="sm"
              className="mt-auto w-fit"
              onClick={() => advance(agent)}
            >
              {ACTION_LABEL[agent.status]}
            </Button>
          </article>
        ))}
      </div>
    </>
  )
}
