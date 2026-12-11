'use client'

import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { INDEXING_TONE, StatusPill } from '@/components/shared/status-pill'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDateTime, formatNumber } from '@/lib/format'
import type { KnowledgeSource } from '@/lib/types'
import { useWorkspace } from '@/lib/workspace-store'

export function KnowledgeView() {
  const { state, update } = useWorkspace()
  const { knowledge } = state
  const indexedItems = knowledge.reduce((sum, source) => sum + source.itemCount, 0)
  const needsAttention = knowledge.filter((source) => source.indexing !== 'Indexed').length

  function resync(source: KnowledgeSource) {
    update((current) => ({
      ...current,
      knowledge: current.knowledge.map((item) =>
        item.id === source.id
          ? { ...item, indexing: 'Indexed', lastSyncedAt: new Date().toISOString() }
          : item,
      ),
    }))
  }

  return (
    <>
      <PageHeader
        title="Knowledge"
        description="Policies, FAQs and articles agents retrieve from. Only indexed sources are used for answers."
      />
      <div className="flex flex-col gap-6 p-6 lg:p-10">
        <section aria-label="Knowledge summary" className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Sources" value={String(knowledge.length)} />
          <StatCard label="Indexed items" value={formatNumber(indexedItems)} />
          <StatCard label="Needs attention" value={String(needsAttention)} hint="Sources indexing or failed" />
        </section>

        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Source</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Brand</TableHead>
                <TableHead className="text-right">Items</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last synced</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {knowledge.map((source) => (
                <TableRow key={source.id}>
                  <TableCell className="font-medium">{source.name}</TableCell>
                  <TableCell>{source.type}</TableCell>
                  <TableCell>{source.department}</TableCell>
                  <TableCell>{source.brand}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatNumber(source.itemCount)}</TableCell>
                  <TableCell>
                    <StatusPill tone={INDEXING_TONE[source.indexing]}>{source.indexing}</StatusPill>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{formatDateTime(source.lastSyncedAt)}</TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm" onClick={() => resync(source)}>
                      {source.indexing === 'Failed' ? 'Retry' : 'Resync'}
                    </Button>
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
