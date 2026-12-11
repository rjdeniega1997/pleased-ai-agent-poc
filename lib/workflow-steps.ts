import {
  BookOpen,
  Brain,
  CircleCheck,
  Globe,
  GitBranch,
  Headset,
  MessageSquare,
  ShieldCheck,
  Shuffle,
  UserCheck,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import type { StepKind } from '@/lib/types'

export type StepKindMeta = {
  label: string
  description: string
  icon: LucideIcon
  inputs: string[]
  outputs: string[]
}

export const STEP_KINDS: Record<StepKind, StepKindMeta> = {
  trigger: {
    label: 'Trigger',
    description: 'Starts the workflow from a helpdesk event',
    icon: Zap,
    inputs: [],
    outputs: ['inquiry_text', 'channel'],
  },
  ai: {
    label: 'AI reasoning',
    description: 'Interprets the inquiry and extracts entities',
    icon: Brain,
    inputs: ['inquiry_text'],
    outputs: ['player_id', 'transaction_id', 'amount'],
  },
  knowledge: {
    label: 'Knowledge retrieval',
    description: 'Searches approved policies and help articles',
    icon: BookOpen,
    inputs: ['query'],
    outputs: ['passages', 'source_ids'],
  },
  api: {
    label: 'API request',
    description: 'Reads or writes an integrated external system',
    icon: Globe,
    inputs: ['player_id'],
    outputs: ['response', 'status_code'],
  },
  transform: {
    label: 'Data transformation',
    description: 'Maps and compares values from earlier steps',
    icon: Shuffle,
    inputs: ['response'],
    outputs: ['normalized_status'],
  },
  condition: {
    label: 'Conditional logic',
    description: 'Branches the flow on a condition',
    icon: GitBranch,
    inputs: ['normalized_status'],
    outputs: ['branch'],
  },
  rule: {
    label: 'Business rule validation',
    description: 'Evaluates configured business rules',
    icon: ShieldCheck,
    inputs: ['amount', 'kyc_status'],
    outputs: ['rules_passed', 'rules_failed'],
  },
  approval: {
    label: 'Human approval',
    description: 'Pauses until a teammate approves the action',
    icon: UserCheck,
    inputs: ['proposed_action'],
    outputs: ['approved'],
  },
  escalation: {
    label: 'Human escalation',
    description: 'Hands the conversation to a human queue',
    icon: Headset,
    inputs: ['trace'],
    outputs: ['queue_id'],
  },
  response: {
    label: 'Customer response',
    description: 'Sends a message to the customer',
    icon: MessageSquare,
    inputs: ['message_template'],
    outputs: ['message_id'],
  },
  end: {
    label: 'End workflow',
    description: 'Closes the execution and records the outcome',
    icon: CircleCheck,
    inputs: ['outcome'],
    outputs: [],
  },
}

export const STEP_KIND_ORDER: StepKind[] = [
  'trigger',
  'ai',
  'knowledge',
  'api',
  'transform',
  'condition',
  'rule',
  'approval',
  'escalation',
  'response',
  'end',
]
