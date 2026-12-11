import type { Skill, SkillIndustry, SkillMetrics, SkillParam, SkillRule, SkillVersion } from '@/lib/types'

type SkillSpec = Omit<Skill, 'metrics' | 'versions' | 'rules' | 'outputs'> & {
  rules: [id: string, label: string, description: string, defaultValue: string][]
}

const CUSTOMER_INPUTS: SkillParam[] = [
  { name: 'inquiry_text', type: 'string', description: 'Customer message from the helpdesk' },
  { name: 'player_id', type: 'string', description: 'Customer or player identifier' },
]

const STANDARD_OUTPUTS: SkillParam[] = [
  { name: 'resolution_status', type: 'enum', description: 'resolved | escalated' },
  { name: 'customer_response', type: 'string', description: 'Message sent to the customer' },
  { name: 'escalation_reason', type: 'string | null', description: 'Reason for handoff, if any' },
]

const DEFAULT_VERSIONS: SkillVersion[] = [
  { version: '1.2.0', date: '2026-11-02', notes: 'Improved ledger and provider status matching' },
  { version: '1.1.0', date: '2026-09-18', notes: 'Added provider status mapping and masking' },
  { version: '1.0.0', date: '2026-07-01', notes: 'Initial release' },
]

function hash(value: string) {
  let h = 2166136261
  for (const char of value) {
    h ^= char.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

function metricsFor(id: string): SkillMetrics {
  const h = hash(id)
  return {
    resolutionRate: 64 + (h % 26),
    successRate: 89 + (h % 10),
    avgSeconds: 38 + (h % 120),
    uses30d: 240 + (h % 1600),
  }
}

function defineSkill(spec: SkillSpec): Skill {
  const { rules, ...rest } = spec
  return {
    ...rest,
    inputs: [...CUSTOMER_INPUTS, ...rest.inputs.filter((input) => !CUSTOMER_INPUTS.some((c) => c.name === input.name))],
    outputs: STANDARD_OUTPUTS,
    rules: rules.map(
      ([id, label, description, defaultValue]): SkillRule => ({ id, label, description, defaultValue }),
    ),
    versions: DEFAULT_VERSIONS,
    metrics: metricsFor(spec.id),
  }
}

const SPECS: SkillSpec[] = [
  {
    id: 'bet-settlement',
    name: 'Bet Settlement Investigation',
    industry: 'iGaming',
    risk: 'Medium',
    summary: 'Explains why a bet is pending, void or settled differently from the event result, and corrects it when policy allows.',
    useCases: ['Disputed bet results', 'Bets still pending after the event ended'],
    integrationIds: ['playtech', 'everymatrix'],
    inputs: [{ name: 'bet_id', type: 'string', description: 'Bet reference from the player' }],
    steps: ['Identify bet and player', 'Fetch bet from wallet ledger', 'Check settlement feed', 'Compare settlement state', 'Apply settlement policy', 'Reply or escalate'],
    rules: [
      ['auto-resettle-window', 'Auto re-settlement window', 'Maximum hours after event end for automatic correction', '24 hours'],
      ['manual-review-stake', 'Manual review stake threshold', 'Stakes above this value are routed to a trader', '€250'],
    ],
    permissions: ['Read bet history', 'Read settlement feed'],
    examples: ['My bet on the Arsenal match won but it shows as lost', 'Why is my bet still pending two days after the match?'],
  },
  {
    id: 'bonus-dispute',
    name: 'Bonus Dispute Resolution',
    industry: 'iGaming',
    risk: 'Medium',
    summary: 'Checks promotion eligibility, awarded free spins and removed bonuses against the active terms version.',
    useCases: ['Missing free spins', 'Bonus removed without explanation'],
    integrationIds: ['softswiss', 'optimove'],
    inputs: [{ name: 'promo_code', type: 'string', description: 'Promotion code, if provided' }],
    steps: ['Identify player', 'Load campaign assignment', 'Check eligibility segment', 'Compare awarded vs claimed', 'Apply terms', 'Reply or escalate'],
    rules: [
      ['max-auto-credit', 'Maximum automatic credit', 'Largest bonus value the agent can award without approval', '€50'],
      ['terms-version', 'Bonus terms version', 'Terms version used to judge eligibility', 'v2026.3'],
    ],
    permissions: ['Read bonus campaigns', 'Read player segments'],
    examples: ['I got free spins in the promo email but never received them', 'My bonus was removed and I did not break any rules'],
  },
  {
    id: 'wagering-calc',
    name: 'Wagering Requirement Calculation',
    industry: 'iGaming',
    risk: 'Low',
    summary: 'Calculates remaining wagering from bonus value, game contribution and wagering already completed.',
    useCases: ['Remaining rollover questions', 'Why a game does not count'],
    integrationIds: ['everymatrix'],
    inputs: [{ name: 'bonus_id', type: 'string', description: 'Active bonus identifier' }],
    steps: ['Load bonus balance and rollover', 'Read contributing bets', 'Apply game contribution table', 'Compute remaining amount', 'Reply'],
    rules: [['contribution-table', 'Game contribution table', 'Percent each game type contributes to rollover', 'Slots 100% · Live 10%']],
    permissions: ['Read bonus state', 'Read bet history'],
    examples: ['How much more do I need to wager to unlock my bonus?', 'Why does roulette not count toward my rollover?'],
  },
  {
    id: 'game-round',
    name: 'Game Round Investigation',
    industry: 'iGaming',
    risk: 'Medium',
    summary: 'Reconstructs a game round from provider logs to explain frozen games, disconnects and unexpected debits.',
    useCases: ['Stake debited without a result', 'Game froze mid-round'],
    integrationIds: ['playtech', 'softswiss'],
    inputs: [{ name: 'round_id', type: 'string', description: 'Round reference, if the player has one' }],
    steps: ['Find round by player and time', 'Read debit and credit legs', 'Check provider round state', 'Decide refund or void', 'Reply or escalate'],
    rules: [['auto-void-round', 'Auto-void unfinished round', 'Void rounds with no result after this many minutes', '30 minutes']],
    permissions: ['Read game rounds'],
    examples: ['My game froze during a round and my stake was taken', 'Round shows a debit but no result'],
  },
  {
    id: 'player-restriction',
    name: 'Player Account Restriction Triage',
    industry: 'iGaming',
    risk: 'High',
    summary: 'Explains active restrictions in neutral language and routes any change to a human reviewer.',
    useCases: ['Why was my account restricted?', 'Restriction after a deposit'],
    integrationIds: ['everymatrix', 'sumsub'],
    inputs: [],
    steps: ['Identify player', 'Read active restriction records', 'Map to customer-safe reason', 'Route change requests to review'],
    rules: [['self-exclusion-hold', 'Self-exclusion hold', 'Self-excluded players are never offered restriction changes', 'Always escalate']],
    permissions: ['Read account state', 'Read verification status'],
    examples: ['My account was restricted yesterday. Why?', 'Please lift the restriction on my account'],
  },
  {
    id: 'onchain-deposit',
    name: 'On-chain Deposit Investigation',
    industry: 'Cryptocurrency',
    risk: 'Medium',
    summary: 'Looks up a transaction hash, checks confirmations and matches it to the customer deposit address.',
    useCases: ['Crypto not yet credited', 'Deposit sent to the wrong address'],
    integrationIds: ['etherscan', 'solscan'],
    inputs: [{ name: 'tx_hash', type: 'string', description: 'Blockchain transaction hash' }],
    steps: ['Extract hash and asset', 'Fetch transaction', 'Check confirmations', 'Match deposit address', 'Credit or escalate'],
    rules: [['confirmations', 'Required confirmations', 'Confirmations before a deposit is credited', '12 (ETH) · 32 (SOL)']],
    permissions: ['Read transaction status', 'Read address history'],
    examples: ['I sent 0.5 ETH two hours ago and it has not arrived', 'What is the status of transaction 0x4c1e…?'],
  },
  {
    id: 'withdrawal-status',
    name: 'Withdrawal Status Investigation',
    industry: 'Cryptocurrency',
    risk: 'Medium',
    summary: 'Reports the custody state of a withdrawal and explains the review or release stage.',
    useCases: ['Withdrawal pending for days', 'Withdrawal marked completed but not received'],
    integrationIds: ['fireblocks', 'etherscan'],
    inputs: [{ name: 'withdrawal_id', type: 'string', description: 'Withdrawal reference' }],
    steps: ['Load withdrawal request', 'Read custody state', 'Check release policy', 'Reply with stage and ETA'],
    rules: [['auto-release', 'Automatic release threshold', 'Withdrawals below this value release without review', '$500']],
    permissions: ['Read custody transactions'],
    examples: ['My withdrawal has been pending for three days', 'Withdrawal shows completed but my wallet is empty'],
  },
  {
    id: 'wrong-network',
    name: 'Incorrect Network Troubleshooting',
    industry: 'Cryptocurrency',
    risk: 'High',
    summary: 'Identifies assets sent on the wrong network and explains the recovery path without promising recovery.',
    useCases: ['USDT sent on the wrong chain', 'Token sent to an unsupported address format'],
    integrationIds: ['etherscan', 'solscan'],
    inputs: [{ name: 'tx_hash', type: 'string', description: 'Transaction hash of the misdirected transfer' }],
    steps: ['Identify chain used', 'Compare with supported networks', 'Check address ownership', 'Explain recovery options', 'Escalate to Crypto Ops'],
    rules: [['recovery-policy', 'Recovery policy', 'Recovery is never automated', 'Escalate, no auto-recovery']],
    permissions: ['Read transaction status', 'Read address history'],
    examples: ['I sent USDT on BSC to my ETH deposit address', 'Can you recover tokens sent on the wrong network?'],
  },
  {
    id: 'memo-tag',
    name: 'Missing Memo or Tag Investigation',
    industry: 'Cryptocurrency',
    risk: 'Medium',
    summary: 'Finds deposits that arrived without a memo or destination tag and attributes them within the lookup window.',
    useCases: ['XRP deposit without destination tag', 'Missing memo on Stellar or Solana'],
    integrationIds: ['solscan', 'fireblocks'],
    inputs: [{ name: 'address', type: 'string', description: 'Shared deposit address' }],
    steps: ['Find untagged deposits', 'Match amount and time', 'Confirm attribution', 'Credit or escalate'],
    rules: [['memo-lookup-window', 'Lookup window', 'How far back untagged deposits are searched', '72 hours']],
    permissions: ['Read transaction status'],
    examples: ['I forgot the destination tag on my XRP deposit'],
  },
  {
    id: 'trading-order',
    name: 'Trading Order Investigation',
    industry: 'Cryptocurrency',
    risk: 'High',
    summary: 'Reconstructs order fills, price slippage and fees for limit and market orders.',
    useCases: ['Limit order filled at a different price', 'Unexpected fee on a fill'],
    integrationIds: ['fireblocks', 'chainalysis'],
    inputs: [{ name: 'order_id', type: 'string', description: 'Order reference' }],
    steps: ['Load order', 'Read fills and fees', 'Compare with price feed', 'Explain outcome', 'Escalate if disputed'],
    rules: [['slippage-tolerance', 'Slippage tolerance', 'Differences above this are reviewed by a trader', '0.5%']],
    permissions: ['Read custody transactions'],
    examples: ['My limit order filled at a worse price than I set'],
  },
  {
    id: 'missing-deposit',
    name: 'Missing Deposit Investigation',
    industry: 'Fintech & Payments',
    risk: 'Medium',
    summary: 'Finds a deposit the customer paid, compares ledger and provider states, and credits the wallet when rules allow.',
    useCases: ['Card or APM deposit not reflected in balance', 'Payment succeeded in the bank but not on the platform'],
    integrationIds: ['zendesk', 'everymatrix', 'stripe', 'sumsub'],
    inputs: [{ name: 'amount', type: 'number', description: 'Amount the customer says they paid' }],
    steps: ['Identify customer and transaction', 'Retrieve ledger transaction', 'Query payment provider', 'Compare statuses', 'Evaluate business rules', 'Credit, or escalate to Payments'],
    rules: [
      ['auto-credit-limit', 'Auto-credit limit', 'Deposits above this value need human approval', '€500'],
      ['kyc-required', 'Require approved KYC', 'Only verified accounts receive automatic credit', 'Yes'],
    ],
    permissions: ['Read wallet ledger', 'Read payment status', 'Credit wallet (approval required)'],
    examples: ['I deposited €200 with my card but my balance did not change', 'My bank shows the payment as successful but nothing appeared on the site'],
  },
  {
    id: 'failed-payment',
    name: 'Failed Payment Investigation',
    industry: 'Fintech & Payments',
    risk: 'Low',
    summary: 'Explains declined and failed payments using processor decline codes and suggests the right next step.',
    useCases: ['Card declined', 'Payment failed after a 3DS challenge'],
    integrationIds: ['stripe', 'adyen', 'paypal'],
    inputs: [{ name: 'payment_ref', type: 'string', description: 'Payment reference or last four digits' }],
    steps: ['Find payment attempt', 'Read decline code', 'Map to customer guidance', 'Reply'],
    rules: [['retry-policy', 'Automatic retry', 'Retry declined payments once after this delay', '10 minutes']],
    permissions: ['Read payment status'],
    examples: ['My card payment was declined but I do not know why'],
  },
  {
    id: 'duplicate-charge',
    name: 'Duplicate Charge Investigation',
    industry: 'Fintech & Payments',
    risk: 'High',
    summary: 'Confirms duplicate captures for the same deposit and prepares a refund for approval.',
    useCases: ['Charged twice for one deposit', 'Two captures with the same reference'],
    integrationIds: ['stripe', 'adyen'],
    inputs: [{ name: 'payment_ref', type: 'string', description: 'Payment reference' }],
    steps: ['Find captures for the reference', 'Confirm duplicate', 'Prepare refund', 'Request approval', 'Notify customer'],
    rules: [['refund-auto', 'Automatic refund limit', 'Duplicates up to this amount are refunded after approval', '€100']],
    permissions: ['Read payment status', 'Issue refund (approval required)'],
    examples: ['I was charged twice for the same deposit', 'My card shows two identical charges from your site'],
  },
  {
    id: 'refund-status',
    name: 'Refund Status Investigation',
    industry: 'Fintech & Payments',
    risk: 'Low',
    summary: 'Reports refund state and expected return time for the original payment method.',
    useCases: ['When will my refund arrive?', 'Refund marked complete but not received'],
    integrationIds: ['stripe', 'paypal'],
    inputs: [{ name: 'refund_ref', type: 'string', description: 'Refund reference' }],
    steps: ['Find refund', 'Read processor state', 'Estimate return window', 'Reply'],
    rules: [['return-window', 'Expected return window', 'Shown to customers as an estimate', '5-10 business days']],
    permissions: ['Read payment status'],
    examples: ['When will my refund arrive?'],
  },
  {
    id: 'reconciliation',
    name: 'Transaction Reconciliation',
    industry: 'Fintech & Payments',
    risk: 'Medium',
    summary: 'Compares ledger totals with provider settlement reports and lists breaks by reason.',
    useCases: ['Daily ledger vs settlement mismatch', 'Missing settlement lines'],
    integrationIds: ['adyen', 'everymatrix'],
    inputs: [{ name: 'settlement_date', type: 'date', description: 'Settlement date to reconcile' }],
    steps: ['Load ledger totals', 'Load provider settlement', 'Match by reference', 'List breaks', 'Summarize for finance'],
    rules: [['tolerance', 'Match tolerance', 'Differences below this are treated as rounding', '€0.01']],
    permissions: ['Read settlement reports', 'Read wallet ledger'],
    examples: ['Our ledger total does not match yesterday’s settlement report'],
  },
  {
    id: 'kyc-troubleshooting',
    name: 'KYC Troubleshooting',
    industry: 'Compliance & Accounts',
    risk: 'Medium',
    summary: 'Explains why a document or selfie check failed and what the customer should upload next.',
    useCases: ['Document rejected repeatedly', 'Selfie check failing'],
    integrationIds: ['sumsub', 'persona'],
    inputs: [],
    steps: ['Identify applicant', 'Read rejection reasons', 'Map to upload guidance', 'Request resubmission', 'Reply'],
    rules: [['doc-retry', 'Resubmission attempts', 'Attempts allowed before manual review', '3']],
    permissions: ['Read applicant status', 'Request resubmission'],
    examples: ['My ID upload keeps getting rejected. What do I need to send?'],
  },
  {
    id: 'verification-status',
    name: 'Account Verification Status',
    industry: 'Compliance & Accounts',
    risk: 'Low',
    summary: 'Reports verification level and what remains outstanding, without disclosing review internals.',
    useCases: ['Am I verified yet?', 'Which verification level do I have?'],
    integrationIds: ['sumsub'],
    inputs: [],
    steps: ['Identify applicant', 'Read verification level', 'Reply with remaining steps'],
    rules: [['sla-days', 'Standard review time', 'Shown as the expected review window', '2 business days']],
    permissions: ['Read applicant status'],
    examples: ['Am I verified yet? I submitted documents last week'],
  },
  {
    id: 'restriction-investigation',
    name: 'Account Restriction Investigation',
    industry: 'Compliance & Accounts',
    risk: 'High',
    summary: 'Investigates withdrawal and play blocks across verification, screening and responsible gaming signals.',
    useCases: ['Withdrawal blocked', 'Play blocked without notice'],
    integrationIds: ['everymatrix', 'chainalysis', 'sumsub'],
    inputs: [],
    steps: ['Identify restriction source', 'Read verification and screening state', 'Summarize safe reason', 'Route any lift to compliance'],
    rules: [['lift-approval', 'Lifting a restriction', 'Requires human approval from compliance', 'Always approval']],
    permissions: ['Read account state', 'Read screening results'],
    examples: ['Why was my withdrawal blocked?'],
  },
  {
    id: 'suspicious-escalation',
    name: 'Suspicious Activity Escalation',
    industry: 'Compliance & Accounts',
    risk: 'High',
    summary: 'Routes concerning activity to the compliance queue with a structured case. Never discloses the review to the customer.',
    useCases: ['Screening hit on a deposit address', 'Unusual pattern flagged by monitoring'],
    integrationIds: ['chainalysis', 'sumsub'],
    inputs: [],
    steps: ['Collect evidence', 'Create compliance case', 'Route to MLRO queue', 'Send neutral customer message'],
    rules: [['escalation-route', 'Escalation route', 'Queue that receives suspicious-activity cases', 'Compliance MLRO queue']],
    permissions: ['Read screening results', 'Create alert (approval required)'],
    examples: ['A deposit address was flagged by screening'],
  },
]

export const SKILLS: Skill[] = SPECS.map(defineSkill)

export const SKILL_INDUSTRIES: SkillIndustry[] = ['iGaming', 'Cryptocurrency', 'Fintech & Payments', 'Compliance & Accounts']

export const DEFAULT_INSTALLED_SKILL_IDS = [
  'bet-settlement',
  'bonus-dispute',
  'wagering-calc',
  'game-round',
  'onchain-deposit',
  'withdrawal-status',
  'wrong-network',
  'missing-deposit',
  'failed-payment',
  'duplicate-charge',
  'refund-status',
  'kyc-troubleshooting',
]

export const SKILL_BY_ID = Object.fromEntries(SKILLS.map((skill) => [skill.id, skill]))
