'use client'

import { Handle, Position, type NodeProps } from '@xyflow/react'
import type { StepNode } from '@/lib/types'
import { STEP_KINDS } from '@/lib/workflow-steps'
import { cn } from '@/lib/utils'

const HUMAN_STEP_KINDS = new Set(['approval', 'escalation'])

export function WorkflowStepNode({ data }: NodeProps<StepNode>) {
  const meta = STEP_KINDS[data.kind]
  const Icon = meta.icon
  const isHuman = HUMAN_STEP_KINDS.has(data.kind)

  return (
    <div className="w-56 rounded-xl border border-border bg-card p-3 shadow-sm">
      <Handle type="target" position={Position.Left} className="size-2! border-0! bg-muted-foreground!" />
      <div className="flex items-center gap-2">
        <span
          className={cn(
            'flex size-7 shrink-0 items-center justify-center rounded-md',
            isHuman ? 'bg-primary text-primary-foreground' : 'bg-primary/10 text-primary',
          )}
        >
          <Icon className="size-3.5" aria-hidden />
        </span>
        <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{meta.label}</span>
      </div>
      <p className="mt-2 text-sm leading-snug font-medium">{data.label}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{data.detail}</p>
      <Handle type="source" position={Position.Right} className="size-2! border-0! bg-muted-foreground!" />
    </div>
  )
}
