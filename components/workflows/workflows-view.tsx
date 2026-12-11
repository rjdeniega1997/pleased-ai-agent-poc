'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { StatusPill } from '@/components/shared/status-pill'
import { WorkflowCanvas } from '@/components/workflows/workflow-canvas'
import { Button } from '@/components/ui/button'
import { createBlankWorkflow } from '@/lib/data/workflows'
import { formatDateTime, makeId } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useWorkspace } from '@/lib/workspace-store'

export function WorkflowsView() {
  const { state, update } = useWorkspace()
  const [selectedId, setSelectedId] = useState(state.workflows[0]?.id)
  const selected = state.workflows.find((workflow) => workflow.id === selectedId) ?? state.workflows[0]
  const linkedAgents = state.agents.filter((agent) => agent.workflowIds.includes(selected.id))

  function createWorkflow() {
    const workflow = createBlankWorkflow(makeId('wf'), `Untitled workflow ${state.workflows.length + 1}`, new Date().toISOString())
    update((current) => ({ ...current, workflows: [...current.workflows, workflow] }))
    setSelectedId(workflow.id)
  }

  return (
    <>
      <PageHeader
        title="Workflows"
        description="Step-by-step flows behind each skill. Published workflows run for every matching inquiry."
        actions={
          <Button size="sm" onClick={createWorkflow}>
            <Plus className="size-4" aria-hidden />
            New workflow
          </Button>
        }
      />
      <div className="grid gap-6 p-6 lg:p-10 xl:grid-cols-[18rem_1fr]">
        <nav aria-label="Workflows" className="flex flex-col gap-2">
          {state.workflows.map((workflow) => {
            const active = workflow.id === selected.id
            return (
              <button
                key={workflow.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedId(workflow.id)}
                className={cn(
                  'flex flex-col gap-1.5 rounded-xl border p-4 text-left transition-colors',
                  active ? 'border-primary bg-primary/5' : 'border-border bg-card hover:bg-muted',
                )}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">{workflow.name}</span>
                  <StatusPill tone={workflow.status === 'Published' ? 'success' : 'neutral'}>{workflow.status}</StatusPill>
                </span>
                <span className="text-xs text-muted-foreground">
                  v{workflow.version} · Updated {formatDateTime(workflow.updatedAt)}
                </span>
              </button>
            )
          })}
        </nav>

        <div className="flex min-w-0 flex-col gap-6">
          <div>
            <h2 className="text-lg font-semibold">{selected.name}</h2>
            <p className="text-sm text-muted-foreground">{selected.description}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              {linkedAgents.length > 0
                ? `Used by ${linkedAgents.map((agent) => agent.name).join(', ')}`
                : 'Not connected to any agent yet'}
            </p>
          </div>
          <WorkflowCanvas nodes={selected.nodes} edges={selected.edges} />
          <section aria-labelledby="history-heading" className="rounded-xl border border-border bg-card">
            <h3 id="history-heading" className="border-b border-border px-5 py-3 text-sm font-semibold">
              Version history
            </h3>
            <ol className="divide-y divide-border">
              {[...selected.history].reverse().map((entry) => (
                <li key={entry.version} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
                  <span>
                    v{entry.version} · {entry.note}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">{formatDateTime(entry.savedAt)}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </>
  )
}
