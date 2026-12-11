import type { Metadata } from 'next'
import { AnalyticsView } from '@/components/analytics/analytics-view'

export const metadata: Metadata = { title: 'Analytics | Resolvo' }

export default function AnalyticsPage() {
  return <AnalyticsView />
}
