'use client'

import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { StatusPill } from '@/components/shared/status-pill'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { SKILLS } from '@/lib/data/skills'
import { formatDuration, formatPercent } from '@/lib/format'
import { useWorkspace } from '@/lib/workspace-store'

const PASS_THRESHOLD = 92

export function TestingView() {
  const { state } = useWorkspace()
  const installed = new Set(state.installedSkillIds)
  const cases = SKILLS.filter((skill) => installed.has(skill.id) && skill.examples.length > 0).map((skill) => ({
    skill,
    scenario: skill.examples[0],
    passed: skill.metrics.successRate >= PASS_THRESHOLD,
  }))
  const passed = cases.filter((testCase) => testCase.passed).length
  const passRate = cases.length ? (passed / cases.length) * 100 : 0

  return (
    <>
      <PageHeader
        title="Testing & Evaluation"
        description="Every installed skill is checked against a representative inquiry. Failing scenarios block publishing."
      />
      <div className="flex flex-col gap-6 p-6 lg:p-10">
        <section aria-label="Suite summary" className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Scenarios" value={String(cases.length)} hint="One per installed skill" />
          <StatCard label="Pass rate" value={formatPercent(passRate)} hint={`${passed} passed, ${cases.length - passed} need work`} />
          <StatCard label="Failing" value={String(cases.length - passed)} hint={`Threshold ${PASS_THRESHOLD}% success`} />
        </section>

        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Scenario</TableHead>
                <TableHead>Skill</TableHead>
                <TableHead>Latency</TableHead>
                <TableHead>Result</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cases.map(({ skill, scenario, passed: ok }) => (
                <TableRow key={skill.id}>
                  <TableCell className="max-w-md whitespace-normal">
                    <span className="text-sm">{scenario}</span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{skill.name}</TableCell>
                  <TableCell className="tabular-nums text-muted-foreground">{formatDuration(skill.metrics.avgSeconds)}</TableCell>
                  <TableCell>
                    <StatusPill tone={ok ? 'success' : 'danger'}>{ok ? 'Passed' : 'Needs work'}</StatusPill>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </>
  )
}
