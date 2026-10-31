import { z } from 'zod'
import { TransactionType, TransactionSource } from '../generated/prisma/client'
import { amountSchema} from './common'

const id = z.coerce.number().int().positive()

// Plain object first — .pick() below can't be used on a schema that has .refine()
const transactionFields = z.object({
  accountId: id,
  toAccountId: id.optional(),
  categoryId: id,
  type: z.enum(TransactionType),
  amount: amountSchema,
  note: z.string().trim().max(200).optional(),
  merchant: z.string().trim().max(100).optional(),
  date: z.coerce.date().optional(),
  source: z.enum(TransactionSource).optional()
})

// Rules that involve more than one field
export const createTransactionSchema = transactionFields
  .refine((d) => d.type !== 'transfer' || d.toAccountId, {
    message: 'toAccountId is required for transfers',
    path: ['toAccountId']
  })
  .refine((d) => d.type !== 'transfer' || d.toAccountId !== d.accountId, {
    message: 'Cannot transfer to the same account',
    path: ['toAccountId']
  })

// Changing type/account isn't supported yet — only these fields are editable
export const updateTransactionSchema = transactionFields
  .pick({ amount: true, note: true, merchant: true, categoryId: true, date: true })
  .partial()

export const transactionQuerySchema = z.object({
  type: z.enum(TransactionType).optional(),
  accountId: id.optional(),
  categoryId: id.optional(),
  from: z.coerce.date().optional(), // inclusive
  to: z.coerce.date().optional(), // exclusive — for October send from=Oct 1, to=Nov 1
  q: z.string().trim().min(1).max(100).optional(),
  cursor: z.string().optional(), // nextCursor from the previous page
  limit: z.coerce.number().int().min(1).max(100).default(20)
})


// Types inferred from the schemas — services use these, so input shape lives in one place
export type CreateTransactionInput = z.infer<typeof createTransactionSchema>
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>
export type TransactionQuery = z.infer<typeof transactionQuerySchema>
