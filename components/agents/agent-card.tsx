import Image from 'next/image'
import { Settings2, Workflow as WorkflowIcon } from 'lucide-react'
import { Metric } from '@/components/shared/stat-card'
import { AGENT_TONE, StatusPill } from '@/components/shared/status-pill'
import { Button } from '@/components/ui/button'
import { SKILL_BY_ID } from '@/lib/data/skills'
import type { Agent, AgentStatus, Workflow } from '@/lib/types'

const ACTION_LABEL: Record<AgentStatus, string> = {
  Draft: 'Start testing',
  Testing: 'Go live',
  Live: 'Pause',
  Paused: 'Resume',
}

const MAX_VISIBLE_SKILLS = 3

type AgentCardProps = {
  agent: Agent
  workflows: Workflow[]
  onAdvance: () => void
  onManageConnections: () => void
}

export function AgentCard({ agent, workflows, onAdvance, onManageConnections }: AgentCardProps) {
  const skills = agent.skillIds.map((id) => SKILL_BY_ID[id]).filter(Boolean)
  const linkedWorkflows = workflows.filter((workflow) => agent.workflowIds.includes(workflow.id))
  const visibleSkills = skills.slice(0, MAX_VISIBLE_SKILLS)
  const hiddenSkillCount = skills.length - visibleSkills.length
  const headingId = `agent-${agent.id}-name`

  return (
    <article
      aria-labelledby={headingId}
      className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card"
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-start gap-4">
          <span className="relative size-14 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
            <Image
              src={`/avatars/${agent.id}.png`}
              alt=""
              fill
              sizes="56px"
              className="object-cover"
            />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id={headingId} className="truncate font-semibold leading-snug">
                {agent.name}
              </h2>
              <StatusPill tone={AGENT_TONE[agent.status]}>{agent.status}</StatusPill>
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground">{agent.role}</p>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground">{agent.description}</p>

        <ul aria-label="Skills" className="flex flex-wrap gap-1.5">
          {visibleSkills.map((skill) => (
            <li key={skill.id} className="rounded-md border border-border bg-background px-2 py-1 text-xs font-medium">
              {skill.name}
            </li>
          ))}
          {hiddenSkillCount > 0 && (
            <li className="px-2 py-1 text-xs text-muted-foreground">+{hiddenSkillCount} more</li>
          )}
        </ul>

        {linkedWorkflows.length > 0 && (
          <ul aria-label="Workflows" className="flex flex-wrap gap-1.5">
            {linkedWorkflows.map((workflow) => (
              <li
                key={workflow.id}
                className="inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary"
              >
                <WorkflowIcon className="size-3" aria-hidden />
                {workflow.name}
              </li>
            ))}
          </ul>
        )}
      </div>

      <dl className="mx-5 mb-5 grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl bg-muted/50 p-4">
        <Metric label="Skills" value={agent.skillIds.length} />
        <Metric label="Workflows" value={agent.workflowIds.length} />
        <Metric label="Knowledge" value={agent.knowledgeIds.length} />
        <Metric label="Systems" value={agent.integrationIds.length} />
      </dl>

      <footer className="mt-auto flex items-center justify-between gap-3 border-t border-border px-5 py-4">
        <p className="min-w-0 truncate text-xs text-muted-foreground">
          {agent.helpdesks.join(' · ')} · {agent.tone} · {agent.guardrails.minConfidence}% min. confidence
        </p>
        <div className="flex shrink-0 items-center gap-1">
          <Button variant="ghost" size="sm" onClick={onManageConnections}>
            <Settings2 className="size-4" aria-hidden />
            Connections
          </Button>
          <Button variant={agent.status === 'Live' ? 'outline' : 'default'} size="sm" onClick={onAdvance}>
            {ACTION_LABEL[agent.status]}
          </Button>
        </div>
      </footer>
    </article>
  )
}
