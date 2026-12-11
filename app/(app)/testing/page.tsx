import type { Metadata } from 'next'
import { TestingView } from '@/components/testing/testing-view'

export const metadata: Metadata = { title: 'Testing & Evaluation | Resolvo' }

export default function TestingPage() {
  return <TestingView />
}
