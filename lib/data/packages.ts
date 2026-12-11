import type { ProductPackage } from '@/lib/types'

export const PRODUCT_PACKAGES: ProductPackage[] = [
  {
    id: 'igaming',
    name: 'iGaming Package',
    tagline: 'Settlement, bonus and round investigations for casino and sportsbook operators.',
    monthlyPrice: 249,
    inclusions: [
      'Bet settlement investigation',
      'Bonus dispute resolution',
      'Game round investigation',
      'Wagering requirement calculation',
      'Prebuilt iGaming triage workflows',
    ],
    skillIds: ['bet-settlement', 'bonus-dispute', 'game-round', 'wagering-calc'],
    integrationIds: ['everymatrix', 'playtech', 'softswiss'],
  },
  {
    id: 'crypto',
    name: 'Cryptocurrency Package',
    tagline: 'On-chain deposit, withdrawal and network troubleshooting with custody-aware routing.',
    monthlyPrice: 199,
    inclusions: [
      'On-chain transaction investigation',
      'Deposit and withdrawal troubleshooting',
      'Incorrect network recovery triage',
      'Blockchain explorer integrations',
    ],
    skillIds: ['onchain-deposit', 'withdrawal-status', 'wrong-network', 'memo-tag'],
    integrationIds: ['etherscan', 'solscan', 'fireblocks'],
  },
  {
    id: 'payments',
    name: 'Payments Package',
    tagline: 'Investigate missing deposits, failed payments and ledger breaks across processors.',
    monthlyPrice: 179,
    inclusions: [
      'Payment investigation',
      'Deposit and withdrawal investigation',
      'Transaction reconciliation',
      'Refund status tracking',
    ],
    skillIds: ['missing-deposit', 'failed-payment', 'duplicate-charge', 'refund-status', 'reconciliation'],
    integrationIds: ['stripe', 'adyen', 'paypal'],
  },
  {
    id: 'compliance',
    name: 'Compliance Package',
    tagline: 'KYC troubleshooting, restriction investigation and compliance escalation paths.',
    monthlyPrice: 219,
    inclusions: [
      'KYC troubleshooting',
      'Account verification status',
      'Account restriction investigation',
      'Suspicious activity escalation workflows',
    ],
    skillIds: ['kyc-troubleshooting', 'verification-status', 'restriction-investigation', 'suspicious-escalation'],
    integrationIds: ['sumsub', 'persona', 'chainalysis'],
  },
]

export const DEFAULT_ACTIVE_PACKAGE_IDS = ['payments']
