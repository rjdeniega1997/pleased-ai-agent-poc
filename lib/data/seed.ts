import { SEED_AGENTS } from '@/lib/data/agents'
import { DEFAULT_INTEGRATION_CONFIG } from '@/lib/data/integrations'
import { SEED_KNOWLEDGE } from '@/lib/data/knowledge'
import { DEFAULT_ACTIVE_PACKAGE_IDS } from '@/lib/data/packages'
import { DEFAULT_INSTALLED_SKILL_IDS, SKILL_BY_ID } from '@/lib/data/skills'
import { MISSING_DEPOSIT_WORKFLOW } from '@/lib/data/workflows'
import type { Execution, ExecutionOutcome, ExecutionStep, WorkspaceState } from '@/lib/types'

const FIRST_EXECUTION_AT = Date.UTC(2026, 11, 11, 9, 0)
const MINUTES_BETWEEN_EXECUTIONS = 53

type ExecutionSpec = {
  inquiry: string
  agentId: string
  skillId: string
  outcome: ExecutionOutcome
  systems: string[]
  decision: string
  response: string
  escalationReason: string | null
  durationSec: number
  cost: number
}

const EXECUTION_SPECS: ExecutionSpec[] = [
  {
    inquiry: 'I deposited €200 with my card but my balance did not change',
    agentId: 'agent-payments',
    skillId: 'missing-deposit',
    outcome: 'Resolved',
    systems: ['Stripe', 'EveryMatrix', 'Sumsub'],
    decision: 'Capture confirmed at provider, credit missing from ledger, KYC approved, amount under €500 auto-credit limit.',
    response: 'We confirmed your €200 deposit and credited it to your balance. It is available now.',
    escalationReason: null,
    durationSec: 41.2,
    cost: 0.31,
  },
  {
    inquiry: 'Charged twice for the same deposit',
    agentId: 'agent-payments',
    skillId: 'duplicate-charge',
    outcome: 'Escalated',
    systems: ['Stripe'],
    decision: 'Two captures found for one reference. Refund exceeds the €100 automatic refund limit.',
    response: 'We found a duplicate charge and passed it to our payments team, who will refund it.',
    escalationReason: 'Refund amount above automatic refund limit',
    durationSec: 58.4,
    cost: 0.36,
  },
  {
    inquiry: 'Why was my withdrawal blocked?',
    agentId: 'agent-player-support',
    skillId: 'player-restriction',
    outcome: 'Escalated',
    systems: ['EveryMatrix', 'Sumsub'],
    decision: 'Active restriction tied to pending verification. Lifting requires compliance approval.',
    response: 'Your withdrawal is paused while we complete a routine check. A specialist will contact you shortly.',
    escalationReason: 'Restriction change requires compliance approval',
    durationSec: 49.7,
    cost: 0.28,
  },
  {
    inquiry: 'My bet on the Arsenal match won but it shows as lost',
    agentId: 'agent-player-support',
    skillId: 'bet-settlement',
    outcome: 'Resolved',
    systems: ['Playtech', 'EveryMatrix'],
    decision: 'Settlement feed showed a stale result. Stake is below the manual review threshold, so the bet was re-settled.',
    response: 'Your bet has been re-settled as a win. The winnings have been added to your balance.',
    escalationReason: null,
    durationSec: 36.8,
    cost: 0.22,
  },
  {
    inquiry: 'I got free spins in the promo email but never received them',
    agentId: 'agent-player-support',
    skillId: 'bonus-dispute',
    outcome: 'Resolved',
    systems: ['SOFTSWISS', 'Optimove'],
    decision: 'Player is in the eligible segment. Free spins were not issued by the campaign engine.',
    response: 'You are eligible for the promotion. We have issued the 20 free spins to your account.',
    escalationReason: null,
    durationSec: 47.1,
    cost: 0.27,
  },
  {
    inquiry: 'My game froze and my stake was taken with no result',
    agentId: 'agent-player-support',
    skillId: 'game-round',
    outcome: 'Reopened',
    systems: ['Playtech'],
    decision: 'Round unfinished after 42 minutes. Auto-void applied and stake returned.',
    response: 'Your stake for the unfinished round has been returned to your balance.',
    escalationReason: null,
    durationSec: 33.5,
    cost: 0.19,
  },
  {
    inquiry: 'I sent 0.5 ETH two hours ago and it has not arrived',
    agentId: 'agent-crypto-desk',
    skillId: 'onchain-deposit',
    outcome: 'Resolved',
    systems: ['Etherscan'],
    decision: 'Transaction has 14 confirmations on Ethereum, above the 12-confirmation requirement. Address matched.',
    response: 'Your 0.5 ETH deposit is confirmed on Ethereum and has been credited to your wallet.',
    escalationReason: null,
    durationSec: 22.5,
    cost: 0.14,
  },
  {
    inquiry: 'I sent USDT on BSC to my ETH deposit address',
    agentId: 'agent-crypto-desk',
    skillId: 'wrong-network',
    outcome: 'Escalated',
    systems: ['Etherscan', 'Solscan'],
    decision: 'Funds arrived on an unsupported network. Recovery is never automated.',
    response: 'We have located your transfer and passed it to our Crypto Ops team, who will advise on next steps.',
    escalationReason: 'Funds on unsupported network, routed to Crypto Ops',
    durationSec: 31.0,
    cost: 0.2,
  },
  {
    inquiry: 'My withdrawal has been pending for three days',
    agentId: 'agent-crypto-desk',
    skillId: 'withdrawal-status',
    outcome: 'Escalated',
    systems: ['Fireblocks'],
    decision: 'Withdrawal is held in custody review beyond the 48-hour release window.',
    response: 'Your withdrawal is in a final review stage. We have escalated it so it can be released.',
    escalationReason: 'Pending longer than 48 hours',
    durationSec: 27.3,
    cost: 0.17,
  },
  {
    inquiry: 'My ID upload keeps getting rejected',
    agentId: 'agent-payments',
    skillId: 'kyc-troubleshooting',
    outcome: 'Resolved',
    systems: ['Sumsub'],
    decision: 'Rejection reason is a blurred document. Customer should resubmit a clear photo.',
    response: 'The photo was blurred. Please upload a clear, well-lit photo of the full document.',
    escalationReason: null,
    durationSec: 64.0,
    cost: 0.33,
  },
  {
    inquiry: 'My card payment was declined but I do not know why',
    agentId: 'agent-payments',
    skillId: 'failed-payment',
    outcome: 'Failed',
    systems: ['Stripe'],
    decision: 'Decline code lookup timed out at the processor.',
    response: 'We could not check this payment right now. A team member will follow up.',
    escalationReason: 'Processor timeout',
    durationSec: 90.2,
    cost: 0.4,
  },
  {
    inquiry: 'When will my refund arrive?',
    agentId: 'agent-payments',
    skillId: 'refund-status',
    outcome: 'Resolved',
    systems: ['Stripe'],
    decision: 'Refund is settled at the processor. Expected return is 5 to 10 business days.',
    response: 'Your refund was issued today and typically arrives within 5 to 10 business days.',
    escalationReason: null,
    durationSec: 12.9,
    cost: 0.12,
  },
]

function buildSteps(spec: ExecutionSpec): ExecutionStep[] {
  const decisionStatus = spec.outcome === 'Failed' ? 'error' : spec.outcome === 'Escalated' ? 'warn' : 'ok'
  return [
    {
      label: 'Inbound message received',
      system: 'Helpdesk',
      status: 'ok',
      durationMs: 120,
      request: 'event: ticket.created',
      response: '200 OK',
    },
    ...spec.systems.map(
      (system, index): ExecutionStep => ({
        label: `Lookup in ${system}`,
        system,
        status: 'ok',
        durationMs: 260 + index * 140,
        request: `GET /${system.toLowerCase()}/records`,
        response: '200 OK',
      }),
    ),
    {
      label: 'Evaluate business rules',
      system: 'Product Pleased AI',
      status: decisionStatus,
      durationMs: 90,
      request: 'rules.evaluate',
      response: spec.decision,
    },
    {
      label: 'Send customer response',
      system: 'Helpdesk',
      status: spec.outcome === 'Failed' ? 'error' : 'ok',
      durationMs: 150,
      request: 'message.create',
      response: spec.response,
    },
  ]
}

function buildExecution(spec: ExecutionSpec, index: number): Execution {
  return {
    id: `exe-${String(index + 1).padStart(4, '0')}`,
    conversationId: `conv-${48210 + index}`,
    inquiry: spec.inquiry,
    agentId: spec.agentId,
    skillId: spec.skillId,
    outcome: spec.outcome,
    durationSec: spec.durationSec,
    cost: spec.cost,
    timestamp: new Date(FIRST_EXECUTION_AT - index * MINUTES_BETWEEN_EXECUTIONS * 60_000).toISOString(),
    externalSystems: spec.systems,
    steps: buildSteps(spec),
    rulesApplied: (SKILL_BY_ID[spec.skillId]?.rules ?? []).map((rule) => `${rule.label}: ${rule.defaultValue}`),
    decision: spec.decision,
    finalResponse: spec.response,
    escalationReason: spec.escalationReason,
  }
}

const SEED_EXECUTIONS = EXECUTION_SPECS.map(buildExecution)

export function createSeedState(): WorkspaceState {
  return {
    agents: SEED_AGENTS,
    installedSkillIds: DEFAULT_INSTALLED_SKILL_IDS,
    skillRuleOverrides: {},
    workflows: [MISSING_DEPOSIT_WORKFLOW],
    integrations: DEFAULT_INTEGRATION_CONFIG,
    packageIds: DEFAULT_ACTIVE_PACKAGE_IDS,
    knowledge: SEED_KNOWLEDGE,
    billing: {
      resolutionPrice: 1.2,
      monthlyLimit: 2500,
      spendAlert: 2000,
      qualification: {
        excludeReopened: true,
        excludeEscalated: true,
        requireCustomerConfirmation: false,
      },
    },
    governance: {
      approvalForFinancial: true,
      retentionDays: 365,
      maskSensitiveData: true,
      auditLogging: true,
    },
    executions: SEED_EXECUTIONS,
  }
}
