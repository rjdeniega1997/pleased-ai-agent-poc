import { OUTCOME_TONE, StatusPill, type StatusTone } from '@/components/shared/status-pill'
import { DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { formatDateTime, formatDuration, formatPreciseCurrency } from '@/lib/format'
import type { Execution, ExecutionStep } from '@/lib/types'

const STEP_TONE: Record<ExecutionStep['status'], StatusTone> = {
  ok: 'success',
  warn: 'warning',
  error: 'danger',
}

const STEP_LABEL: Record<ExecutionStep['status'], string> = {
  ok: 'Passed',
  warn: 'Review',
  error: 'Failed',
}

export function ExecutionDetail({ execution, agentName }: { execution: Execution; agentName: string }) {
  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-balance">{execution.inquiry}</DialogTitle>
        <DialogDescription>
          {agentName} · {formatDateTime(execution.timestamp)} · {execution.conversationId}
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-wrap items-center gap-3">
        <StatusPill tone={OUTCOME_TONE[execution.outcome]}>{execution.outcome}</StatusPill>
        <span className="text-xs text-muted-foreground">
          Handled in {formatDuration(execution.durationSec)} · compute {formatPreciseCurrency(execution.cost)}
        </span>
      </div>

      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">Decision</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">{execution.decision}</p>
        {execution.escalationReason && (
          <p className="text-sm leading-relaxed">
            <span className="font-medium">Escalated:</span> {execution.escalationReason}
          </p>
        )}
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">Trace</h3>
        <ol className="flex flex-col gap-2">
          {execution.steps.map((step, index) => (
            <li key={`${step.label}-${index}`} className="flex items-start justify-between gap-3 rounded-lg border border-border p-3">
              <div className="min-w-0">
                <p className="text-sm font-medium">{step.label}</p>
                <p className="mt-0.5 text-xs break-words text-muted-foreground">
                  {step.system} · {step.request}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <StatusPill tone={STEP_TONE[step.status]}>{STEP_LABEL[step.status]}</StatusPill>
                <span className="text-xs tabular-nums text-muted-foreground">{step.durationMs} ms</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">Rules applied</h3>
        {execution.rulesApplied.length > 0 ? (
          <ul className="list-inside list-disc text-sm text-muted-foreground">
            {execution.rulesApplied.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No skill rules applied.</p>
        )}
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">Customer reply</h3>
        <blockquote className="rounded-lg bg-muted p-4 text-sm leading-relaxed">{execution.finalResponse}</blockquote>
      </section>
    </>
  )
}
