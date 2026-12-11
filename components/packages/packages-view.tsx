'use client'

import { Check } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { StatusPill } from '@/components/shared/status-pill'
import { Switch } from '@/components/ui/switch'
import { PRODUCT_PACKAGES } from '@/lib/data/packages'
import { formatCurrency } from '@/lib/format'
import { useWorkspace } from '@/lib/workspace-store'

export function PackagesView() {
  const { state, update } = useWorkspace()
  const active = new Set(state.packageIds)
  const monthlyTotal = PRODUCT_PACKAGES.filter((pkg) => active.has(pkg.id)).reduce((sum, pkg) => sum + pkg.monthlyPrice, 0)

  function setActive(packageId: string, on: boolean) {
    update((current) => ({
      ...current,
      packageIds: on
        ? [...current.packageIds.filter((id) => id !== packageId), packageId]
        : current.packageIds.filter((id) => id !== packageId),
    }))
  }

  return (
    <>
      <PageHeader
        title="Product Packages"
        description="Prebuilt skill bundles for each operating vertical. Activate a package to include its skills and workflows."
      />
      <div className="flex flex-col gap-6 p-6 lg:p-10">
        <section aria-label="Package summary" className="grid gap-4 sm:grid-cols-2">
          <StatCard label="Active packages" value={`${active.size} of ${PRODUCT_PACKAGES.length}`} />
          <StatCard label="Monthly package fees" value={formatCurrency(monthlyTotal)} hint="Billed on the next invoice" />
        </section>

        <div className="grid gap-4 lg:grid-cols-2">
          {PRODUCT_PACKAGES.map((pkg) => {
            const isActive = active.has(pkg.id)
            return (
              <article
                key={pkg.id}
                className={`flex flex-col gap-5 rounded-xl border bg-card p-6 ${isActive ? 'border-primary' : 'border-border'}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold">{pkg.name}</h2>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{pkg.tagline}</p>
                  </div>
                  <StatusPill tone={isActive ? 'success' : 'neutral'}>{isActive ? 'Active' : 'Inactive'}</StatusPill>
                </div>
                <p className="text-2xl font-semibold tabular-nums">
                  {formatCurrency(pkg.monthlyPrice)}
                  <span className="text-sm font-normal text-muted-foreground"> / month</span>
                </p>
                <ul className="flex flex-col gap-2 text-sm">
                  {pkg.inclusions.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex items-center justify-between border-t border-border pt-4">
                  <span className="text-sm text-muted-foreground">Activate package</span>
                  <Switch
                    checked={isActive}
                    onCheckedChange={(checked) => setActive(pkg.id, checked)}
                    aria-label={`Activate ${pkg.name}`}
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
