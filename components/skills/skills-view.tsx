'use client'

import { useState } from 'react'
import { PageHeader } from '@/components/shared/page-header'
import { Metric } from '@/components/shared/stat-card'
import { RISK_TONE, StatusPill } from '@/components/shared/status-pill'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { SKILL_INDUSTRIES, SKILLS } from '@/lib/data/skills'
import { formatNumber } from '@/lib/format'
import { useWorkspace } from '@/lib/workspace-store'

const ALL_INDUSTRIES = 'All'

export function SkillsView() {
  const { state, update } = useWorkspace()
  const [industry, setIndustry] = useState(ALL_INDUSTRIES)
  const installed = new Set(state.installedSkillIds)
  const visible = SKILLS.filter((skill) => industry === ALL_INDUSTRIES || skill.industry === industry)

  function setInstalled(skillId: string, on: boolean) {
    update((current) => ({
      ...current,
      installedSkillIds: on
        ? [...current.installedSkillIds.filter((id) => id !== skillId), skillId]
        : current.installedSkillIds.filter((id) => id !== skillId),
    }))
  }

  return (
    <>
      <PageHeader
        title="Agent Skills"
        description={`${installed.size} of ${SKILLS.length} skills installed. Installed skills can be assigned to agents.`}
      />
      <div className="flex flex-col gap-6 p-6 lg:p-10">
        <Tabs value={industry} onValueChange={(value) => setIndustry(String(value))}>
          <TabsList className="flex-wrap">
            {[ALL_INDUSTRIES, ...SKILL_INDUSTRIES].map((name) => (
              <TabsTrigger key={name} value={name}>
                {name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((skill) => {
            const isInstalled = installed.has(skill.id)
            return (
              <article key={skill.id} className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">{skill.industry}</p>
                    <h2 className="mt-0.5 font-semibold leading-snug">{skill.name}</h2>
                  </div>
                  <StatusPill tone={RISK_TONE[skill.risk]}>{skill.risk} risk</StatusPill>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{skill.summary}</p>
                <dl className="grid grid-cols-3 gap-3">
                  <Metric label="Resolution" value={`${skill.metrics.resolutionRate}%`} />
                  <Metric label="Success" value={`${skill.metrics.successRate}%`} />
                  <Metric label="Uses (30d)" value={formatNumber(skill.metrics.uses30d)} />
                </dl>
                <div className="mt-auto flex items-center justify-between border-t border-border pt-4">
                  <span className="text-sm text-muted-foreground">{isInstalled ? 'Installed' : 'Not installed'}</span>
                  <Switch
                    checked={isInstalled}
                    onCheckedChange={(checked) => setInstalled(skill.id, checked)}
                    aria-label={`Install ${skill.name}`}
                  />
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </>
  )
}
