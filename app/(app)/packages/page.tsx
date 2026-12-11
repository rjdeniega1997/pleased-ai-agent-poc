import type { Metadata } from 'next'
import { PackagesView } from '@/components/packages/packages-view'

export const metadata: Metadata = { title: 'Product Packages | Product Pleased AI' }

export default function PackagesPage() {
  return <PackagesView />
}
