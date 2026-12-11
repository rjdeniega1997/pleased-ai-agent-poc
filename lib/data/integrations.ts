import type { ActionRisk, Integration, IntegrationCategory, IntegrationConfig } from '@/lib/types'

type ActionSpec = [verb: string, label: string, risk: ActionRisk]

type IntegrationSpec = Omit<Integration, 'actions'> & { actions: ActionSpec[] }

function defineIntegration({ actions, ...rest }: IntegrationSpec): Integration {
  return {
    ...rest,
    actions: actions.map(([verb, label, risk]) => ({ id: `${rest.id}.${verb}`, label, risk })),
  }
}

const SPECS: IntegrationSpec[] = [
  {
    id: 'pleased',
    name: 'Pleased',
    category: 'Customer Support',
    description: 'Reads conversations and posts agent replies in Pleased without replacing the helpdesk.',
    authType: 'API key',
    authFields: ['Workspace ID', 'API key'],
    dataSources: ['Conversations', 'Customer profiles'],
    actions: [
      ['tickets.read', 'Read conversations', 'Read'],
      ['tickets.reply', 'Send reply', 'Write'],
      ['tickets.escalate', 'Escalate to agent', 'Write'],
    ],
  },
  {
    id: 'zendesk',
    name: 'Zendesk',
    category: 'Customer Support',
    description: 'Syncs tickets, requesters and macros. Agents reply and hand off inside Zendesk.',
    authType: 'OAuth 2.0',
    authFields: ['Subdomain', 'Client ID', 'Client secret'],
    dataSources: ['Tickets', 'Users', 'Macros'],
    actions: [
      ['tickets.read', 'Read tickets', 'Read'],
      ['users.read', 'Look up requester', 'Read'],
      ['tickets.reply', 'Post internal or public reply', 'Write'],
      ['tickets.escalate', 'Assign to group', 'Write'],
    ],
  },
  {
    id: 'intercom',
    name: 'Intercom',
    category: 'Customer Support',
    description: 'Answers conversations in Intercom messenger and routes escalations to inbox teams.',
    authType: 'OAuth 2.0',
    authFields: ['Access token'],
    dataSources: ['Conversations', 'Contacts'],
    actions: [
      ['conversations.read', 'Read conversations', 'Read'],
      ['conversations.reply', 'Reply in conversation', 'Write'],
      ['conversations.escalate', 'Assign to team', 'Write'],
    ],
  },
  {
    id: 'freshdesk',
    name: 'Freshdesk',
    category: 'Customer Support',
    description: 'Connects Freshdesk tickets and contacts for automated replies and escalation.',
    authType: 'API key',
    authFields: ['Domain', 'API key'],
    dataSources: ['Tickets', 'Contacts'],
    actions: [
      ['tickets.read', 'Read tickets', 'Read'],
      ['tickets.reply', 'Post reply', 'Write'],
    ],
  },
  {
    id: 'stripe',
    name: 'Stripe',
    category: 'Payments',
    description: 'Reads PaymentIntents and charges for card deposits, and issues refunds after approval.',
    authType: 'Restricted API key',
    authFields: ['Restricted key (read)', 'Restricted key (refunds)'],
    dataSources: ['Payment intents', 'Charges', 'Refunds'],
    actions: [
      ['payments.read', 'Read payment status', 'Read'],
      ['refunds.create', 'Issue refund', 'Financial'],
    ],
  },
  {
    id: 'adyen',
    name: 'Adyen',
    category: 'Payments',
    description: 'Looks up payment references and settlement state across card and APM methods.',
    authType: 'API key',
    authFields: ['API key', 'Merchant account'],
    dataSources: ['Payments', 'Settlement reports'],
    actions: [
      ['payments.read', 'Read payment status', 'Read'],
      ['refunds.create', 'Issue refund', 'Financial'],
    ],
  },
  {
    id: 'paypal',
    name: 'PayPal',
    category: 'Payments',
    description: 'Checks order and capture status for wallet deposits and refund requests.',
    authType: 'OAuth 2.0',
    authFields: ['Client ID', 'Client secret'],
    dataSources: ['Orders', 'Captures'],
    actions: [
      ['orders.read', 'Read order status', 'Read'],
      ['refunds.create', 'Issue refund', 'Financial'],
    ],
  },
  {
    id: 'everymatrix',
    name: 'EveryMatrix',
    category: 'iGaming',
    description: 'Wallet ledger, bet history and bonus state for the operator platform.',
    authType: 'Basic auth',
    authFields: ['Operator ID', 'Username', 'Password'],
    dataSources: ['Wallet ledger', 'Bets', 'Bonuses', 'Accounts'],
    actions: [
      ['ledger.read', 'Read wallet ledger', 'Read'],
      ['bets.read', 'Read bet history', 'Read'],
      ['bonuses.read', 'Read bonus state', 'Read'],
      ['wallet.credit', 'Credit wallet', 'Financial'],
      ['accounts.restrict', 'Apply account restriction', 'Write'],
    ],
  },
  {
    id: 'softswiss',
    name: 'SOFTSWISS',
    category: 'iGaming',
    description: 'Bonus engine and game round history for promotions and free spins.',
    authType: 'API key',
    authFields: ['Brand ID', 'API key'],
    dataSources: ['Bonus campaigns', 'Free spins', 'Rounds'],
    actions: [
      ['bonuses.read', 'Read bonus campaigns', 'Read'],
      ['rounds.read', 'Read game rounds', 'Read'],
      ['bonuses.void', 'Void bonus', 'Write'],
    ],
  },
  {
    id: 'playtech',
    name: 'Playtech',
    category: 'iGaming',
    description: 'Settlement feed and round-level detail for sportsbook and casino products.',
    authType: 'OAuth 2.0',
    authFields: ['Client ID', 'Client secret'],
    dataSources: ['Settlements', 'Rounds'],
    actions: [
      ['settlements.read', 'Read settlement feed', 'Read'],
      ['rounds.read', 'Read game rounds', 'Read'],
    ],
  },
  {
    id: 'optimove',
    name: 'Optimove',
    category: 'iGaming',
    description: 'Player segments and campaign history to explain promotional eligibility.',
    authType: 'API key',
    authFields: ['Tenant', 'API key'],
    dataSources: ['Player segments', 'Campaigns'],
    actions: [
      ['players.read', 'Read player segments', 'Read'],
      ['campaigns.read', 'Read campaign history', 'Read'],
    ],
  },
  {
    id: 'etherscan',
    name: 'Etherscan',
    category: 'Cryptocurrency',
    description: 'Confirms Ethereum and EVM-chain transactions and deposit addresses.',
    authType: 'API key',
    authFields: ['API key'],
    dataSources: ['Transactions', 'Addresses', 'Token transfers'],
    actions: [
      ['transactions.read', 'Read transaction status', 'Read'],
      ['addresses.read', 'Read address history', 'Read'],
    ],
  },
  {
    id: 'solscan',
    name: 'Solscan',
    category: 'Cryptocurrency',
    description: 'Solana transaction lookup including memo fields for deposit attribution.',
    authType: 'API key',
    authFields: ['API key'],
    dataSources: ['Transactions', 'Memos'],
    actions: [['transactions.read', 'Read transaction status', 'Read']],
  },
  {
    id: 'fireblocks',
    name: 'Fireblocks',
    category: 'Cryptocurrency',
    description: 'Custody transaction state for withdrawals and internal wallet movements.',
    authType: 'API key + signing key',
    authFields: ['API key', 'Signing key'],
    dataSources: ['Vault transactions', 'Withdrawals'],
    actions: [
      ['transactions.read', 'Read custody transactions', 'Read'],
      ['withdrawals.release', 'Release withdrawal', 'Financial'],
    ],
  },
  {
    id: 'sumsub',
    name: 'Sumsub',
    category: 'Identity and Compliance',
    description: 'KYC applicant status, document review and verification level.',
    authType: 'HMAC signature',
    authFields: ['App token', 'Secret key'],
    dataSources: ['Applicants', 'Documents', 'Verification levels'],
    actions: [
      ['applicants.read', 'Read applicant status', 'Read'],
      ['applicants.review', 'Request document resubmission', 'Write'],
    ],
  },
  {
    id: 'persona',
    name: 'Persona',
    category: 'Identity and Compliance',
    description: 'Identity verification inquiries and failed-check reasons.',
    authType: 'API key',
    authFields: ['API key'],
    dataSources: ['Inquiries', 'Checks'],
    actions: [['inquiries.read', 'Read inquiry results', 'Read']],
  },
  {
    id: 'chainalysis',
    name: 'Chainalysis',
    category: 'Identity and Compliance',
    description: 'Wallet screening and risk alerts. Alerts are routed to compliance, never to the customer.',
    authType: 'API key',
    authFields: ['API key'],
    dataSources: ['Screening results', 'Alerts'],
    actions: [
      ['screening.read', 'Read screening result', 'Read'],
      ['alerts.escalate', 'Escalate alert to compliance', 'Write'],
    ],
  },
  {
    id: 'rest-api',
    name: 'REST API',
    category: 'Developer Tools',
    description: 'Call any internal REST endpoint with a server-side secret and an explicit allowlist.',
    authType: 'Bearer token',
    authFields: ['Base URL', 'Bearer token'],
    dataSources: ['Custom endpoints'],
    actions: [['requests.custom', 'Call custom endpoint', 'Write']],
  },
  {
    id: 'webhooks',
    name: 'Webhooks',
    category: 'Developer Tools',
    description: 'Receive signed events from your platform to start or resume workflows.',
    authType: 'Signing secret',
    authFields: ['Signing secret'],
    dataSources: ['Events'],
    actions: [['events.receive', 'Receive events', 'Read']],
  },
  {
    id: 'mcp-servers',
    name: 'MCP Servers',
    category: 'Developer Tools',
    description: 'Expose approved tools from Model Context Protocol servers to agents.',
    authType: 'Server URL + token',
    authFields: ['Server URL', 'Token'],
    dataSources: ['Tools'],
    actions: [['tools.invoke', 'Invoke server tool', 'Write']],
  },
  {
    id: 'custom-api',
    name: 'Custom API Connections',
    category: 'Developer Tools',
    description: 'Bring your own connector with mapped fields, retries and masking rules.',
    authType: 'Custom',
    authFields: ['Connector definition', 'Credentials'],
    dataSources: ['Mapped fields'],
    actions: [['connections.call', 'Call connection', 'Write']],
  },
]

export const INTEGRATIONS: Integration[] = SPECS.map(defineIntegration)

export const INTEGRATION_CATEGORIES: IntegrationCategory[] = [
  'Customer Support',
  'Payments',
  'iGaming',
  'Cryptocurrency',
  'Identity and Compliance',
  'Developer Tools',
]

const CONNECTED_BY_DEFAULT = ['zendesk', 'everymatrix', 'playtech', 'softswiss', 'stripe', 'etherscan', 'sumsub']

export const DEFAULT_INTEGRATION_CONFIG: Record<string, IntegrationConfig> = Object.fromEntries(
  INTEGRATIONS.map((integration) => [
    integration.id,
    {
      connected: CONNECTED_BY_DEFAULT.includes(integration.id),
      permissions: Object.fromEntries(
        integration.actions.map((action) => [action.id, action.risk === 'Read']),
      ),
      lastTest: CONNECTED_BY_DEFAULT.includes(integration.id) ? 'passed' : null,
      testedAt: CONNECTED_BY_DEFAULT.includes(integration.id) ? '2026-12-10T08:00:00Z' : null,
    } satisfies IntegrationConfig,
  ]),
)

export function integrationIdOf(actionId: string) {
  return actionId.split('.')[0]
}
