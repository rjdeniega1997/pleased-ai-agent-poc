import type { AgentStatus, ExecutionOutcome, IndexingStatus, ActionRisk, SkillRisk } from '@/lib/types'
import { cn } from '@/lib/utils'

export type StatusTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger'

const TONE_CLASSES: Record<StatusTone, string> = {
  neutral: 'bg-muted text-muted-foreground',
  primary: 'bg-primary/10 text-primary',
  success: 'bg-success/15 text-success',
  warning: 'bg-warning/25 text-foreground',
  danger: 'bg-destructive/10 text-destructive',
}

export const OUTCOME_TONE: Record<ExecutionOutcome, StatusTone> = {
  Resolved: 'success',
  Escalated: 'warning',
  Reopened: 'primary',
  Failed: 'danger',
}

export const AGENT_TONE: Record<AgentStatus, StatusTone> = {
  Live: 'success',
  Testing: 'primary',
  Paused: 'neutral',
  Draft: 'neutral',
}

export const INDEXING_TONE: Record<IndexingStatus, StatusTone> = {
  Indexed: 'success',
  Indexing: 'warning',
  Failed: 'danger',
}

export const RISK_TONE: Record<SkillRisk, StatusTone> = {
  Low: 'success',
  Medium: 'warning',
  High: 'danger',
}

export const ACTION_RISK_TONE: Record<ActionRisk, StatusTone> = {
  Read: 'neutral',
  Write: 'warning',
  Financial: 'danger',
}

export function StatusPill({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: StatusTone
  className?: string
  children: React.ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        TONE_CLASSES[tone],
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  )
}
