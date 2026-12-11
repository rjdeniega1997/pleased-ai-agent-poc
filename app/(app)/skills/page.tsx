import type { Metadata } from 'next'
import { SkillsView } from '@/components/skills/skills-view'

export const metadata: Metadata = { title: 'Agent Skills | Product Pleased AI' }

export default function SkillsPage() {
  return <SkillsView />
}
