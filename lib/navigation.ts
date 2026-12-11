import {
  Bot,
  BookOpen,
  ChartColumn,
  CreditCard,
  FlaskConical,
  LayoutDashboard,
  Package,
  Plug,
  ScrollText,
  Settings,
  Sparkles,
  Workflow,
  type LucideIcon,
} from 'lucide-react'

export type NavItem = { href: string; label: string; icon: LucideIcon }

export const NAV_ITEMS: NavItem[] = [
  { href: '/overview', label: 'Overview', icon: LayoutDashboard },
  { href: '/agents', label: 'AI Agents', icon: Bot },
  { href: '/skills', label: 'Agent Skills', icon: Sparkles },
  { href: '/workflows', label: 'Workflows', icon: Workflow },
  { href: '/knowledge', label: 'Knowledge', icon: BookOpen },
  { href: '/integrations', label: 'Integrations', icon: Plug },
  { href: '/testing', label: 'Testing & Evaluation', icon: FlaskConical },
  { href: '/activity', label: 'Activity Logs', icon: ScrollText },
  { href: '/analytics', label: 'Analytics', icon: ChartColumn },
  { href: '/packages', label: 'Product Packages', icon: Package },
  { href: '/billing', label: 'Billing & Usage', icon: CreditCard },
  { href: '/settings', label: 'Settings', icon: Settings },
]
