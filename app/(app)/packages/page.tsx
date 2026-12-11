import type { Metadata } from 'next'
import { PackagesView } from '@/components/packages/packages-view'

export const metadata: Metadata = { title: 'Product Packages | Resolvo' }

export default function PackagesPage() {
  return <PackagesView />
}
