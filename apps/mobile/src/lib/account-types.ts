import type { AccountType } from '@expense/shared'

// Display names, in the order the type chips show them
export const ACCOUNT_TYPE_LABEL: Record<AccountType, string> = {
  cash: 'Cash',
  bank: 'Bank account',
  credit_card: 'Credit card',
  wallet: 'Wallet'
}

export const ACCOUNT_TYPES = Object.keys(ACCOUNT_TYPE_LABEL) as AccountType[]
