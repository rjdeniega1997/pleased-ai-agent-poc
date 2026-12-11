'use client'

import { useState } from 'react'
import { PageHeader } from '@/components/shared/page-header'
import { ACTION_RISK_TONE, StatusPill } from '@/components/shared/status-pill'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { INTEGRATIONS, INTEGRATION_CATEGORIES } from '@/lib/data/integrations'
import { formatDateTime } from '@/lib/format'
import type { Integration, IntegrationConfig } from '@/lib/types'
import { useWorkspace } from '@/lib/workspace-store'

export function IntegrationsView() {
  const { state, update } = useWorkspace()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected: Integration | null = INTEGRATIONS.find((integration) => integration.id === selectedId) ?? null
  const selectedConfig = selected ? state.integrations[selected.id] : undefined

  function patchConfig(integrationId: string, change: (config: IntegrationConfig) => IntegrationConfig) {
    update((current) => ({
      ...current,
      integrations: {
        ...current.integrations,
        [integrationId]: change(current.integrations[integrationId]),
      },
    }))
  }

  return (
    <>
      <PageHeader
        title="Integrations"
        description="Connect the systems agents read from and act in. Each action is permissioned separately."
      />
      <div className="flex flex-col gap-10 p-6 lg:p-10">
        {INTEGRATION_CATEGORIES.map((category) => {
          const items = INTEGRATIONS.filter((integration) => integration.category === category)
          return (
            <section key={category} aria-labelledby={`category-${category}`} className="flex flex-col gap-4">
              <h2 id={`category-${category}`} className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
                {category}
              </h2>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {items.map((integration) => {
                  const config = state.integrations[integration.id]
                  return (
                    <article key={integration.id} className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-semibold">{integration.name}</h3>
                        <StatusPill tone={config?.connected ? 'success' : 'neutral'}>
                          {config?.connected ? 'Connected' : 'Not connected'}
                        </StatusPill>
                      </div>
                      <p className="text-sm leading-relaxed text-muted-foreground">{integration.description}</p>
                      <p className="mt-auto text-xs text-muted-foreground">Auth: {integration.authType}</p>
                      <Button variant="outline" size="sm" className="w-fit" onClick={() => setSelectedId(integration.id)}>
                        Configure
                      </Button>
                    </article>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelectedId(null)}>
        <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-lg">
          {selected && selectedConfig && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.name}</DialogTitle>
                <DialogDescription>{selected.description}</DialogDescription>
              </DialogHeader>

              <div className="flex items-center justify-between gap-4 rounded-lg border border-border p-4">
                <div>
                  <Label htmlFor="integration-connected" className="font-medium">
                    Connected
                  </Label>
                  <p className="text-xs text-muted-foreground">Requires {selected.authFields.join(', ')}</p>
                </div>
                <Switch
                  id="integration-connected"
                  checked={selectedConfig.connected}
                  onCheckedChange={(connected) => patchConfig(selected.id, (config) => ({ ...config, connected }))}
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <p className="text-xs text-muted-foreground">
                  {selectedConfig.lastTest && selectedConfig.testedAt
                    ? `Last test ${selectedConfig.lastTest} · ${formatDateTime(selectedConfig.testedAt)}`
                    : 'Not tested yet'}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!selectedConfig.connected}
                  onClick={() =>
                    patchConfig(selected.id, (config) => ({
                      ...config,
                      lastTest: 'passed',
                      testedAt: new Date().toISOString(),
                    }))
                  }
                >
                  Test connection
                </Button>
              </div>

              <section aria-labelledby="permissions-heading" className="flex flex-col gap-2">
                <h3 id="permissions-heading" className="text-sm font-semibold">
                  Permissions
                </h3>
                <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
                  {selected.actions.map((action) => {
                    const allowed = selectedConfig.permissions[action.id] ?? false
                    return (
                      <li key={action.id} className="flex items-center justify-between gap-3 px-4 py-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium">{action.label}</p>
                          <div className="mt-1">
                            <StatusPill tone={ACTION_RISK_TONE[action.risk]}>{action.risk}</StatusPill>
                          </div>
                        </div>
                        <Switch
                          checked={allowed}
                          aria-label={`Allow ${action.label}`}
                          onCheckedChange={(checked) =>
                            patchConfig(selected.id, (config) => ({
                              ...config,
                              permissions: { ...config.permissions, [action.id]: checked },
                            }))
                          }
                        />
                      </li>
                    )
                  })}
                </ul>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Financial actions always require approval, regardless of this setting.
                </p>
              </section>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
