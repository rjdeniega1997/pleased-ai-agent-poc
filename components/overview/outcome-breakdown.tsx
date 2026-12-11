import { formatPercent } from '@/lib/format'
import type { Execution, ExecutionOutcome } from '@/lib/types'
import { cn } from '@/lib/utils'

const OUTCOME_ORDER: ExecutionOutcome[] = ['Resolved', 'Escalated', 'Reopened', 'Failed']

const SEGMENT_CLASS: Record<ExecutionOutcome, string> = {
  Resolved: 'bg-success',
  Escalated: 'bg-warning',
  Reopened: 'bg-primary/60',
  Failed: 'bg-destructive',
}

export function OutcomeBreakdown({ executions }: { executions: Execution[] }) {
  const total = Math.max(executions.length, 1)
  const counts = OUTCOME_ORDER.map((outcome) => ({
    outcome,
    count: executions.filter((execution) => execution.outcome === outcome).length,
  }))
  const resolvedCount = counts.find((item) => item.outcome === 'Resolved')?.count ?? 0
  const resolutionRate = (resolvedCount / total) * 100

  return (
    <section
      aria-labelledby="outcomes-heading"
      className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-5 lg:p-6"
    >
      <header>
        <h2 id="outcomes-heading" className="font-semibold">
          Outcomes
        </h2>
        <p className="mt-0.5 text-xs text-muted-foreground">Last {executions.length} executions</p>
      </header>

      <div>
        <p className="text-4xl font-semibold tracking-tight tabular-nums">{formatPercent(resolutionRate)}</p>
        <p className="mt-1 text-sm text-muted-foreground">resolved without a human</p>
      </div>

      <div className="flex h-3 gap-1" aria-hidden>
        {counts
          .filter((item) => item.count > 0)
          .map(({ outcome, count }) => (
            <span
              key={outcome}
              className={cn('rounded-full', SEGMENT_CLASS[outcome])}
              style={{ flexGrow: count }}
            />
          ))}
      </div>

      <ul className="flex flex-col gap-3">
        {counts.map(({ outcome, count }) => (
          <li key={outcome} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2">
              <span aria-hidden className={cn('size-2.5 rounded-full', SEGMENT_CLASS[outcome])} />
              {outcome}
            </span>
            <span className="tabular-nums text-muted-foreground">
              {count} · {formatPercent((count / total) * 100)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
