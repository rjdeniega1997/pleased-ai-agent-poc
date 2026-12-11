import type { Metadata } from 'next'
import { AgentsView } from '@/components/agents/agents-view'

export const metadata: Metadata = { title: 'AI Agents | Resolvo' }

export default function AgentsPage() {
  return <AgentsView />
}
