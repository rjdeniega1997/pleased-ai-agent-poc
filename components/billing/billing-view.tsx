'use client'

import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { formatCurrency, formatNumber, formatPercent } from '@/lib/format'
import type { BillingSettings } from '@/lib/types'
import { useWorkspace } from '@/lib/workspace-store'

const MONTH_TO_DATE_BASELINE_RESOLUTIONS = 1184

function parseNonNegative(value: string) {
  return Math.max(0, Number(value) || 0)
}

export function BillingView() {
  const { state, update } = useWorkspace()
  const { billing } = state
  const qualifying = state.executions.filter((execution) => {
    if (execution.outcome === 'Resolved') return true
    if (execution.outcome === 'Reopened') return !billing.qualification.excludeReopened
    if (execution.outcome === 'Escalated') return !billing.qualification.excludeEscalated
    return false
  }).length
  const billableResolutions = MONTH_TO_DATE_BASELINE_RESOLUTIONS + qualifying
  const usage = (billableResolutions / billing.monthlyLimit) * 100
  const estimatedSpend = billableResolutions * billing.resolutionPrice

  function patchBilling(change: (settings: BillingSettings) => BillingSettings) {
    update((current) => ({ ...current, billing: change(current.billing) }))
  }

  return (
    <>
      <PageHeader title="Billing & Usage" description="You are charged per qualified resolution, not per message." />
      <div className="flex flex-col gap-6 p-6 lg:p-10">
        <section aria-label="Usage summary" className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Billable resolutions"
            value={formatNumber(billableResolutions)}
            hint={`${formatPercent(usage, 0)} of ${formatNumber(billing.monthlyLimit)} monthly cap`}
          />
          <StatCard label="Estimated spend" value={formatCurrency(estimatedSpend)} hint="Month to date" />
          <StatCard
            label="Spend alert"
            value={formatNumber(billing.spendAlert)}
            hint={billableResolutions >= billing.spendAlert ? 'Alert threshold reached' : 'Resolutions until alert shown in usage'}
          />
        </section>

        <div className="grid gap-6 xl:grid-cols-2">
          <section aria-labelledby="pricing-heading" className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6">
            <h2 id="pricing-heading" className="font-semibold">
              Pricing and limits
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="resolution-price">Price per resolution (USD)</Label>
                <Input
                  id="resolution-price"
                  type="number"
                  min={0}
                  step={0.01}
                  value={billing.resolutionPrice}
                  onChange={(event) => patchBilling((settings) => ({ ...settings, resolutionPrice: parseNonNegative(event.target.value) }))}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="monthly-limit">Monthly resolution cap</Label>
                <Input
                  id="monthly-limit"
                  type="number"
                  min={0}
                  value={billing.monthlyLimit}
                  onChange={(event) => patchBilling((settings) => ({ ...settings, monthlyLimit: parseNonNegative(event.target.value) }))}
                />
              </div>
              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label htmlFor="spend-alert">Alert at this many resolutions</Label>
                <Input
                  id="spend-alert"
                  type="number"
                  min={0}
                  value={billing.spendAlert}
                  onChange={(event) => patchBilling((settings) => ({ ...settings, spendAlert: parseNonNegative(event.target.value) }))}
                />
              </div>
            </div>
            <div
              role="meter"
              aria-label="Monthly cap usage"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.min(100, Math.round(usage))}
              className="h-2 overflow-hidden rounded-full bg-muted"
            >
              <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, usage)}%` }} />
            </div>
          </section>

          <section aria-labelledby="qualification-heading" className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6">
            <h2 id="qualification-heading" className="font-semibold">
              What counts as a resolution
            </h2>
            <QualificationRow
              id="exclude-reopened"
              label="Exclude reopened tickets"
              checked={billing.qualification.excludeReopened}
              onChange={(checked) =>
                patchBilling((settings) => ({ ...settings, qualification: { ...settings.qualification, excludeReopened: checked } }))
              }
            />
            <QualificationRow
              id="exclude-escalated"
              label="Exclude escalated conversations"
              checked={billing.qualification.excludeEscalated}
              onChange={(checked) =>
                patchBilling((settings) => ({ ...settings, qualification: { ...settings.qualification, excludeEscalated: checked } }))
              }
            />
            <QualificationRow
              id="require-confirmation"
              label="Require customer confirmation"
              checked={billing.qualification.requireCustomerConfirmation}
              onChange={(checked) =>
                patchBilling((settings) => ({
                  ...settings,
                  qualification: { ...settings.qualification, requireCustomerConfirmation: checked },
                }))
              }
            />
          </section>
        </div>
      </div>
    </>
  )
}

function QualificationRow({
  id,
  label,
  checked,
  onChange,
}: {
  id: string
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <Label htmlFor={id} className="font-normal">
        {label}
      </Label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  )
}
