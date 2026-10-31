import { z } from 'zod'

// Route params arrive as strings ("/accounts/5") — coerce to a positive integer
export const idParamSchema = z.object({
  id: z.coerce.number().int().positive()
})

// Money stays a string so Prisma.Decimal gets the exact value (no float on the way)
// Accepts 250, "250", "250.5", "-100.25" — max 2 decimals
export const balanceSchema = z.coerce
  .string()
  .trim()
  .regex(/^-?\d+(\.\d{1,2})?$/, 'Must be a number with max 2 decimals')

// Same, but must be > 0 (transaction and budget amounts)
export const amountSchema = balanceSchema.refine((v) => Number(v) > 0, 'Must be greater than 0')



// ?month=5&year=2026 — both optional (reports default to the current month)
export const monthYearQuerySchema = z.object({
  month: z.coerce.number().int().min(1).max(12).optional(),
  year: z.coerce.number().int().min(2000).max(2100).optional()
})


export type MonthYearQuery = z.infer<typeof monthYearQuerySchema>


