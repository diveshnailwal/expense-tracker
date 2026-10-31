// Same values as the Prisma enums in apps/api/prisma/schema.prisma.
// Mobile/web can't import Prisma, so they get their own copy here.
// apps/api/src/lib/enumGuard.ts fails the typecheck if the two ever drift apart.

export const AccountType = {
  cash: 'cash',
  bank: 'bank',
  credit_card: 'credit_card',
  wallet: 'wallet'
} as const
export type AccountType = (typeof AccountType)[keyof typeof AccountType]

export const TransactionType = {
  income: 'income',
  expense: 'expense',
  transfer: 'transfer'
} as const
export type TransactionType = (typeof TransactionType)[keyof typeof TransactionType]

export const CategoryType = {
  income: 'income',
  expense: 'expense'
} as const
export type CategoryType = (typeof CategoryType)[keyof typeof CategoryType]

export const TransactionSource = {
  manual: 'manual',
  upi: 'upi',
  sms: 'sms',
  ocr: 'ocr',
  import_csv: 'import_csv'
} as const
export type TransactionSource = (typeof TransactionSource)[keyof typeof TransactionSource]
