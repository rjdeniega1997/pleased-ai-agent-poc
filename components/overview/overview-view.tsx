'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { OutcomeBreakdown } from '@/components/overview/outcome-breakdown'
import { OverviewHero } from '@/components/overview/overview-hero'
import { VolumeChart } from '@/components/overview/volume-chart'
import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { AGENT_TONE, OUTCOME_TONE, StatusPill } from '@/components/shared/status-pill'
import { Button } from '@/components/ui/button'
import { DAILY_VOLUME } from '@/lib/data/analytics'
import { formatDateTime, formatDuration, formatNumber, formatPercent } from '@/lib/format'
import { useWorkspace } from '@/lib/workspace-store'

export function OverviewView() {
  const { state } = useWorkspace()
  const { executions, agents } = state
  const today = DAILY_VOLUME[DAILY_VOLUME.length - 1]
  const yesterday = DAILY_VOLUME[DAILY_VOLUME.length - 2]
  const inquiriesToday = today.resolved + today.escalated
  const resolvedDelta = ((today.resolved - yesterday.resolved) / yesterday.resolved) * 100
  const escalationRate = (today.escalated / inquiriesToday) * 100
  const sampleSize = Math.max(executions.length, 1)
  const avgSeconds = executions.reduce((sum, execution) => sum + execution.durationSec, 0) / sampleSize
  const avgCost = executions.reduce((sum, execution) => sum + execution.cost, 0) / sampleSize
  const liveAgents = agents.filter((agent) => agent.status === 'Live').length
  const recent = executions.slice(0, 6)

  return (
    <>
      <PageHeader
        title="Overview"
        description="How your AI agents are resolving customer inquiries right now."
        actions={
          <Button variant="outline" size="sm" nativeButton={false} render={<Link href="/activity" />}>
            View activity
          </Button>
        }
      />
      <div className="flex flex-col gap-6 p-6 lg:p-10">
        <OverviewHero
          resolvedToday={today.resolved}
          delta={resolvedDelta}
          trend={DAILY_VOLUME}
          liveAgents={liveAgents}
          totalAgents={agents.length}
        />

        <section aria-label="Key metrics" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          <StatCard label="Inquiries today" value={formatNumber(inquiriesToday)} hint="Resolved and escalated" />
          <StatCard label="Escalation rate" value={formatPercent(escalationRate)} hint="Passed to a human team today" />
          <StatCard label="Avg. handling time" value={formatDuration(avgSeconds)} hint="From first message to reply" />
          <StatCard label="Avg. cost per inquiry" value={`€${avgCost.toFixed(2)}`} hint="Across recent executions" />
        </section>

        <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <VolumeChart data={DAILY_VOLUME} />
          <OutcomeBreakdown executions={executions} />
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <section aria-labelledby="recent-heading" className="rounded-2xl border border-border bg-card">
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

          <section aria-labelledby="agents-heading" className="rounded-2xl border border-border bg-card">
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
