'use client'

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { CHART_MUTED, CHART_PRIMARY, DAILY_VOLUME } from '@/lib/data/analytics'
import { SKILLS } from '@/lib/data/skills'
import { formatNumber, formatPercent } from '@/lib/format'
import type { ExecutionOutcome } from '@/lib/types'
import { useWorkspace } from '@/lib/workspace-store'

const OUTCOME_ORDER: ExecutionOutcome[] = ['Resolved', 'Escalated', 'Reopened', 'Failed']
const AXIS_TICK = { fontSize: 12, fill: 'oklch(0.5 0.01 265)' }

export function AnalyticsView() {
  const { state } = useWorkspace()
  const { executions } = state
  const total = executions.length || 1
  const totalVolume = DAILY_VOLUME.reduce((sum, day) => sum + day.resolved + day.escalated, 0)
  const resolvedVolume = DAILY_VOLUME.reduce((sum, day) => sum + day.resolved, 0)
  const topSkills = [...SKILLS].sort((a, b) => b.metrics.uses30d - a.metrics.uses30d).slice(0, 6)

  return (
    <>
      <PageHeader title="Analytics" description="Volume, resolution and the skills doing the most work." />
      <div className="flex flex-col gap-6 p-6 lg:p-10">
        <section aria-label="Analytics summary" className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Inquiries (14 days)" value={formatNumber(totalVolume)} />
          <StatCard label="Resolution rate (14 days)" value={formatPercent((resolvedVolume / totalVolume) * 100)} />
          <StatCard label="Escalations (14 days)" value={formatNumber(totalVolume - resolvedVolume)} />
        </section>

        <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          <section aria-labelledby="volume-heading" className="rounded-xl border border-border bg-card p-5">
            <h2 id="volume-heading" className="font-semibold">
              Daily volume
            </h2>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={DAILY_VOLUME} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="oklch(0.923 0.004 265)" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} tick={AXIS_TICK} />
                  <YAxis tickLine={false} axisLine={false} tick={AXIS_TICK} />
                  <Tooltip cursor={{ fill: 'oklch(0.96 0.003 265)' }} />
                  <Legend />
                  <Bar dataKey="resolved" name="Resolved" stackId="volume" fill={CHART_PRIMARY} />
                  <Bar dataKey="escalated" name="Escalated" stackId="volume" fill={CHART_MUTED} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section aria-labelledby="outcomes-heading" className="rounded-xl border border-border bg-card p-5">
            <h2 id="outcomes-heading" className="font-semibold">
              Outcomes (recent executions)
            </h2>
            <ul className="mt-5 flex flex-col gap-4">
              {OUTCOME_ORDER.map((outcome) => {
                const count = executions.filter((execution) => execution.outcome === outcome).length
                const share = (count / total) * 100
                return (
                  <li key={outcome} className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>{outcome}</span>
                      <span className="tabular-nums text-muted-foreground">
                        {count} · {formatPercent(share, 0)}
                      </span>
                    </div>
                    <div
                      role="meter"
                      aria-label={`${outcome} share`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(share)}
                      className="h-2 overflow-hidden rounded-full bg-muted"
                    >
                      <div className="h-full rounded-full bg-primary" style={{ width: `${share}%` }} />
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>

        <section aria-labelledby="skills-heading" className="overflow-x-auto rounded-xl border border-border bg-card">
          <h2 id="skills-heading" className="border-b border-border px-5 py-4 font-semibold">
            Top skills by usage
          </h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Skill</TableHead>
                <TableHead>Industry</TableHead>
                <TableHead className="text-right">Uses (30d)</TableHead>
                <TableHead className="text-right">Resolution</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topSkills.map((skill) => (
                <TableRow key={skill.id}>
                  <TableCell className="font-medium">{skill.name}</TableCell>
                  <TableCell className="text-muted-foreground">{skill.industry}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatNumber(skill.metrics.uses30d)}</TableCell>
                  <TableCell className="text-right tabular-nums">{skill.metrics.resolutionRate}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      </div>
    </>
  )
}
