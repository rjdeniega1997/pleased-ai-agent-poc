'use client'

import { useState } from 'react'
import { ExecutionDetail } from '@/components/activity/execution-detail'
import { PageHeader } from '@/components/shared/page-header'
import { OUTCOME_TONE, StatusPill } from '@/components/shared/status-pill'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatDateTime, formatDuration } from '@/lib/format'
import type { Execution, ExecutionOutcome } from '@/lib/types'
import { useWorkspace } from '@/lib/workspace-store'

const ALL_OUTCOMES = 'All'
const OUTCOMES: (typeof ALL_OUTCOMES | ExecutionOutcome)[] = [ALL_OUTCOMES, 'Resolved', 'Escalated', 'Reopened', 'Failed']

export function ActivityView() {
  const { state } = useWorkspace()
  const [outcome, setOutcome] = useState<string>(ALL_OUTCOMES)
  const [selected, setSelected] = useState<Execution | null>(null)
  const rows = state.executions.filter((execution) => outcome === ALL_OUTCOMES || execution.outcome === outcome)
  const agentName = (agentId: string) => state.agents.find((agent) => agent.id === agentId)?.name ?? 'Unknown agent'

  return (
    <>
      <PageHeader
        title="Activity Logs"
        description="Every inquiry handled by an agent, with the systems it touched and the decision it made."
      />
      <div className="flex flex-col gap-4 p-6 lg:p-10">
        <Tabs value={outcome} onValueChange={(value) => setOutcome(String(value))}>
          <TabsList className="flex-wrap">
            {OUTCOMES.map((name) => (
              <TabsTrigger key={name} value={name}>
                {name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Inquiry</TableHead>
                <TableHead>Agent</TableHead>
                <TableHead>Outcome</TableHead>
                <TableHead className="text-right">Duration</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>
                  <span className="sr-only">Details</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((execution) => (
                <TableRow key={execution.id}>
                  <TableCell className="max-w-xs whitespace-normal font-medium">{execution.inquiry}</TableCell>
                  <TableCell className="text-muted-foreground">{agentName(execution.agentId)}</TableCell>
                  <TableCell>
                    <StatusPill tone={OUTCOME_TONE[execution.outcome]}>{execution.outcome}</StatusPill>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{formatDuration(execution.durationSec)}</TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{formatDateTime(execution.timestamp)}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => setSelected(execution)}>
                      View trace
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-2xl">
          {selected && <ExecutionDetail execution={selected} agentName={agentName(selected.agentId)} />}
        </DialogContent>
      </Dialog>
    </>
  )
}
