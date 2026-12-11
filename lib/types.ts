import type { Edge, Node } from '@xyflow/react'

export type AgentStatus = 'Draft' | 'Testing' | 'Live' | 'Paused'
export type Helpdesk = 'Zendesk' | 'Intercom' | 'Pleased' | 'Freshdesk'
export type Tone = 'Professional' | 'Friendly' | 'Concise' | 'Empathetic'

export type Guardrails = {
  minConfidence: number
  escalateAboveAmount: number
  approvalForFinancial: boolean
  approvalForRestrictions: boolean
  maskSensitiveData: boolean
  customRules: string[]
}

export type Agent = {
  id: string
  name: string
  description: string
  role: string
  instructions: string
  tone: Tone
  languages: string[]
  status: AgentStatus
  skillIds: string[]
  workflowIds: string[]
  knowledgeIds: string[]
  integrationIds: string[]
  allowedActions: string[]
  escalationConditions: string[]
  guardrails: Guardrails
  helpdesks: Helpdesk[]
  updatedAt: string
}

export type SkillIndustry = 'iGaming' | 'Cryptocurrency' | 'Fintech & Payments' | 'Compliance & Accounts'
export type SkillRisk = 'Low' | 'Medium' | 'High'
export type SkillParam = { name: string; type: string; description: string }
export type SkillRule = { id: string; label: string; description: string; defaultValue: string }
export type SkillVersion = { version: string; date: string; notes: string }
export type SkillMetrics = { resolutionRate: number; successRate: number; avgSeconds: number; uses30d: number }

export type Skill = {
  id: string
  name: string
  industry: SkillIndustry
  risk: SkillRisk
  summary: string
  useCases: string[]
  integrationIds: string[]
  inputs: SkillParam[]
  outputs: SkillParam[]
  steps: string[]
  rules: SkillRule[]
  permissions: string[]
  examples: string[]
  versions: SkillVersion[]
  metrics: SkillMetrics
}

export type RuleOverride = { enabled: boolean; value: string }

export type IntegrationCategory =
  | 'Customer Support'
  | 'Payments'
  | 'iGaming'
  | 'Cryptocurrency'
  | 'Identity and Compliance'
  | 'Developer Tools'

export type ActionRisk = 'Read' | 'Write' | 'Financial'
export type IntegrationAction = { id: string; label: string; risk: ActionRisk }

export type Integration = {
  id: string
  name: string
  category: IntegrationCategory
  description: string
  authType: string
  authFields: string[]
  actions: IntegrationAction[]
  dataSources: string[]
}

export type IntegrationConfig = {
  connected: boolean
  permissions: Record<string, boolean>
  lastTest: 'passed' | 'failed' | null
  testedAt: string | null
}

export type ProductPackage = {
  id: string
  name: string
  tagline: string
  monthlyPrice: number
  inclusions: string[]
  skillIds: string[]
  integrationIds: string[]
}

export type KnowledgeType = 'Website' | 'PDF' | 'Text' | 'FAQ' | 'Policy' | 'SOP' | 'Article'
export type IndexingStatus = 'Indexed' | 'Indexing' | 'Failed'

export type KnowledgeSource = {
  id: string
  name: string
  type: KnowledgeType
  department: string
  brand: string
  indexing: IndexingStatus
  itemCount: number
  lastSyncedAt: string
}

export type StepKind =
  | 'trigger'
  | 'ai'
  | 'knowledge'
  | 'api'
  | 'transform'
  | 'condition'
  | 'rule'
  | 'approval'
  | 'escalation'
  | 'response'
  | 'end'

export type StepData = {
  kind: StepKind
  label: string
  detail: string
  onError: string
}

export type StepNode = Node<StepData, 'step'>

export type WorkflowVersion = { version: number; savedAt: string; note: string }

export type Workflow = {
  id: string
  name: string
  description: string
  status: 'Draft' | 'Published'
  version: number
  updatedAt: string
  nodes: StepNode[]
  edges: Edge[]
  history: WorkflowVersion[]
}

export type BillingSettings = {
  resolutionPrice: number
  monthlyLimit: number
  spendAlert: number
  qualification: {
    excludeReopened: boolean
    excludeEscalated: boolean
    requireCustomerConfirmation: boolean
  }
}

export type Governance = {
  approvalForFinancial: boolean
  retentionDays: number
  maskSensitiveData: boolean
  auditLogging: boolean
}

export type WorkspaceState = {
  agents: Agent[]
  installedSkillIds: string[]
  skillRuleOverrides: Record<string, Record<string, RuleOverride>>
  workflows: Workflow[]
  integrations: Record<string, IntegrationConfig>
  packageIds: string[]
  knowledge: KnowledgeSource[]
  billing: BillingSettings
  governance: Governance
  executions: Execution[]
}

export type ExecutionOutcome = 'Resolved' | 'Escalated' | 'Reopened' | 'Failed'

export type ExecutionStep = {
  label: string
  system: string
  status: 'ok' | 'warn' | 'error'
  durationMs: number
  request: string
  response: string
}

export type Execution = {
  id: string
  conversationId: string
  inquiry: string
  agentId: string
  skillId: string | null
  outcome: ExecutionOutcome
  durationSec: number
  cost: number
  timestamp: string
  externalSystems: string[]
  steps: ExecutionStep[]
  rulesApplied: string[]
  decision: string
  finalResponse: string
  escalationReason: string | null
}
