import type { Metadata } from 'next'
import { WorkflowsView } from '@/components/workflows/workflows-view'

export const metadata: Metadata = { title: 'Workflows | Resolvo' }

export default function WorkflowsPage() {
  return <WorkflowsView />
}
