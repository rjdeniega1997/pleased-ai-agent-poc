import type { Edge } from '@xyflow/react'
import type { StepData, StepKind, StepNode, Workflow } from '@/lib/types'

const DEFAULT_ON_ERROR = 'Retry once, then escalate'

function step(id: string, kind: StepKind, label: string, detail: string, x: number, y = 0): StepNode {
  const data: StepData = { kind, label, detail, onError: DEFAULT_ON_ERROR }
  return { id, type: 'step', position: { x, y }, data }
}

function edge(id: string, source: string, target: string, label?: string): Edge {
  return { id, source, target, label, type: 'smoothstep' }
}

const MISSING_DEPOSIT_NODES: StepNode[] = [
  step('trigger', 'trigger', 'Inbound: missing deposit', 'Intent: missing_deposit · channel: Zendesk', 0),
  step('identify', 'ai', 'Identify customer & transaction', 'Extract player ID, amount and time window from the message', 260),
  step('ledger', 'api', 'Retrieve ledger transaction', 'GET /ledger/transactions?player_id&since=2h', 520),
  step('provider', 'api', 'Query payment provider', 'Stripe or Adyen status by payment reference', 780),
  step('compare', 'transform', 'Compare transaction statuses', 'Map ledger and provider states to one status', 1040),
  step('rules', 'rule', 'Evaluate business rules', 'KYC approved · amount within auto-credit limit · no open restriction', 1300),
  step('decision', 'condition', 'Determine resolution', 'Eligible for automatic credit?', 1560),
  step('confirm', 'response', 'Confirm credit to customer', 'Send amount, currency and expected arrival', 1840, -110),
  step('escalate', 'escalation', 'Escalate to Payments team', 'Route to Payments queue with full trace attached', 1840, 110),
  step('close', 'end', 'Close conversation', 'Record outcome and skill version', 2120),
]

const MISSING_DEPOSIT_EDGES: Edge[] = [
  edge('e1', 'trigger', 'identify'),
  edge('e2', 'identify', 'ledger'),
  edge('e3', 'ledger', 'provider'),
  edge('e4', 'provider', 'compare'),
  edge('e5', 'compare', 'rules'),
  edge('e6', 'rules', 'decision'),
  edge('e7', 'decision', 'confirm', 'Eligible'),
  edge('e8', 'decision', 'escalate', 'Not eligible'),
  edge('e9', 'confirm', 'close'),
  edge('e10', 'escalate', 'close'),
]

export const MISSING_DEPOSIT_WORKFLOW: Workflow = {
  id: 'wf-missing-deposit',
  name: 'Missing Deposit Investigation',
  description: 'Preconfigured workflow behind the Missing Deposit Investigation skill.',
  status: 'Published',
  version: 3,
  updatedAt: '2026-12-02T15:30:00Z',
  nodes: MISSING_DEPOSIT_NODES,
  edges: MISSING_DEPOSIT_EDGES,
  history: [
    { version: 1, savedAt: '2026-10-02T09:12:00Z', note: 'Initial template from skill library' },
    { version: 2, savedAt: '2026-11-04T11:40:00Z', note: 'Added provider status comparison' },
    { version: 3, savedAt: '2026-12-02T15:30:00Z', note: 'Added KYC rule and escalation branch' },
  ],
}

export function createBlankWorkflow(id: string, name: string, savedAt: string): Workflow {
  return {
    id,
    name,
    description: 'Custom workflow',
    status: 'Draft',
    version: 1,
    updatedAt: savedAt,
    nodes: [step('trigger', 'trigger', 'Trigger', 'Choose the helpdesk event that starts this flow', 0), step('end', 'end', 'End workflow', 'Close the conversation', 260)],
    edges: [edge('e1', 'trigger', 'end')],
    history: [{ version: 1, savedAt, note: 'Created workflow' }],
  }
}
