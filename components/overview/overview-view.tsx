'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { Metric, StatCard } from '@/components/shared/stat-card'
import { AGENT_TONE, OUTCOME_TONE, StatusPill } from '@/components/shared/status-pill'
import { Button } from '@/components/ui/button'
import { formatDateTime, formatDuration, formatNumber, formatPercent } from '@/lib/format'
import { useWorkspace } from '@/lib/workspace-store'

export function OverviewView() {
  const { state } = useWorkspace()
  const { executions, agents } = state
  const resolved = executions.filter((execution) => execution.outcome === 'Resolved').length
  const resolutionRate = executions.length ? (resolved / executions.length) * 100 : 0
  const avgSeconds = executions.reduce((sum, execution) => sum + execution.durationSec, 0) / Math.max(executions.length, 1)
  const liveAgents = agents.filter((agent) => agent.status === 'Live').length
  const recent = executions.slice(0, 6)

  return (
    <>
      <PageHeader
        title="Overview"
        description="How your AI agents are resolving customer inquiries right now."
        actions={
          <Button variant="outline" size="sm" render={<Link href="/activity" />}>
            View activity
          </Button>
        }
      />
      <div className="flex flex-col gap-6 p-6 lg:p-10">
        <section aria-label="Key metrics" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          <StatCard label="Resolution rate" value={formatPercent(resolutionRate)} hint="Inquiries closed without a human" />
          <StatCard label="Inquiries handled" value={formatNumber(executions.length)} hint="Most recent executions" />
          <StatCard label="Avg. handling time" value={formatDuration(avgSeconds)} hint="From first message to reply" />
          <StatCard label="Live agents" value={`${liveAgents} of ${agents.length}`} hint="Currently answering customers" />
        </section>

        <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <section aria-labelledby="recent-heading" className="rounded-xl border border-border bg-card">
            <header className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 id="recent-heading" className="font-semibold">
                Recent resolutions
              </h2>
              <Link href="/activity" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                All activity
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </header>
            <ul className="divide-y divide-border">
              {recent.map((execution) => (
                <li key={execution.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{execution.inquiry}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatDateTime(execution.timestamp)} · {formatDuration(execution.durationSec)}
                    </p>
                  </div>
                  <StatusPill tone={OUTCOME_TONE[execution.outcome]}>{execution.outcome}</StatusPill>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="agents-heading" className="rounded-xl border border-border bg-card">
            <header className="border-b border-border px-5 py-4">
              <h2 id="agents-heading" className="font-semibold">
                Agents
              </h2>
            </header>
            <ul className="divide-y divide-border">
              {agents.map((agent) => (
                <li key={agent.id} className="flex items-center justify-between gap-3 px-5 py-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{agent.name}</p>
                    <p className="text-xs text-muted-foreground">{agent.helpdesks.join(', ')}</p>
                  </div>
                  <StatusPill tone={AGENT_TONE[agent.status]}>{agent.status}</StatusPill>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  )
}
