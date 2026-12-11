'use client'

import { PageHeader } from '@/components/shared/page-header'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import type { Governance } from '@/lib/types'
import { useWorkspace } from '@/lib/workspace-store'

export function SettingsView() {
  const { state, update } = useWorkspace()
  const { governance } = state

  function patchGovernance(change: Partial<Governance>) {
    update((current) => ({ ...current, governance: { ...current.governance, ...change } }))
  }

  return (
    <>
      <PageHeader title="Settings" description="Workspace-wide controls for approvals, data handling and auditing." />
      <div className="flex max-w-3xl flex-col gap-6 p-6 lg:p-10">
        <section aria-labelledby="workspace-heading" className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6">
          <h2 id="workspace-heading" className="font-semibold">
            Workspace
          </h2>
          <div className="flex flex-col gap-2">
            <Label htmlFor="workspace-name">Workspace name</Label>
            <Input id="workspace-name" defaultValue="Halcyon Operations" />
          </div>
        </section>

        <section aria-labelledby="governance-heading" className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6">
          <h2 id="governance-heading" className="font-semibold">
            Governance
          </h2>
          <SettingRow
            id="approval-financial"
            label="Require approval for financial actions"
            description="Refunds, credits and withdrawal releases wait for a teammate."
            checked={governance.approvalForFinancial}
            onChange={(checked) => patchGovernance({ approvalForFinancial: checked })}
          />
          <SettingRow
            id="mask-sensitive"
            label="Mask sensitive data"
            description="Card numbers, bank details and document numbers are masked in logs and replies."
            checked={governance.maskSensitiveData}
            onChange={(checked) => patchGovernance({ maskSensitiveData: checked })}
          />
          <SettingRow
            id="audit-logging"
            label="Audit logging"
            description="Record every tool call and decision for later review."
            checked={governance.auditLogging}
            onChange={(checked) => patchGovernance({ auditLogging: checked })}
          />
          <div className="flex flex-col gap-2">
            <Label htmlFor="retention-days">Conversation retention (days)</Label>
            <Input
              id="retention-days"
              type="number"
              min={1}
              className="max-w-40"
              value={governance.retentionDays}
              onChange={(event) => patchGovernance({ retentionDays: Math.max(1, Number(event.target.value) || 1) })}
            />
          </div>
        </section>
      </div>
    </>
  )
}

function SettingRow({
  id,
  label,
  description,
  checked,
  onChange,
}: {
  id: string
  label: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <Label htmlFor={id} className="font-medium">
          {label}
        </Label>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  )
}
