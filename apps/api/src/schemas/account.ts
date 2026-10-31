import { z } from 'zod'
import { AccountType } from '../generated/prisma/client'
import { balanceSchema } from './common'

export const createAccountSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(50),
  type: z.enum(AccountType),
  balance: balanceSchema.default('0'),
  icon: z.string().optional(),
  color: z.string().optional()
})

// Balance and type can't be edited directly — balance only changes via transactions
export const updateAccountSchema = createAccountSchema
  .pick({ name: true, icon: true, color: true })
  .partial()



export type CreateAccountInput = z.infer<typeof createAccountSchema>
export type UpdateAccountInput = z.infer<typeof updateAccountSchema>
