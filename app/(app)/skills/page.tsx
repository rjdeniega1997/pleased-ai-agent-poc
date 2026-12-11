import type { Metadata } from 'next'
import { SkillsView } from '@/components/skills/skills-view'

export const metadata: Metadata = { title: 'Agent Skills | Resolvo' }

export default function SkillsPage() {
  return <SkillsView />
}
