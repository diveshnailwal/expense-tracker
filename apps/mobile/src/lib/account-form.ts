import { createAccountSchema, type AccountType } from '@expense/shared'
import { z } from 'zod'
import { isPositiveAmount } from './amount-input'

// Shared by "New account" and the onboarding screen
export const accountFormSchema = z.object({
  name: createAccountSchema.shape.name,
  // Positive only: the decimal keypad has no minus key. For a credit card the user types
  // what they owe, and toBalance() makes it negative. Empty = 0
  balance: z
    .string()
    .trim()
    .regex(/^(\d+(\.\d{1,2})?)?$/, 'Enter an amount like 2500 or 2500.50')
})

export type AccountFormValues = z.infer<typeof accountFormSchema>

export const emptyAccountForm: AccountFormValues = { name: '', balance: '' }

// What the API stores: a card's bill is money you owe → a negative balance
export const toBalance = (type: AccountType, typed: string) => {
  const amount = typed || '0'
  return type === 'credit_card' && isPositiveAmount(amount) ? `-${amount}` : amount
}
