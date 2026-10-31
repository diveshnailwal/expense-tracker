import { z } from 'zod'
import { amountSchema } from './common'

export const createBudgetSchema = z.object({
  categoryId: z.coerce.number().int().positive(),
  amount: amountSchema,
  month: z.coerce.number().int().min(1).max(12),
  year: z.coerce.number().int().min(2000).max(2100)
})

export const updateBudgetSchema = z.object({
  amount: amountSchema
})

export type CreateBudgetInput = z.infer<typeof createBudgetSchema>
export type UpdateBudgetInput = z.infer<typeof updateBudgetSchema>
