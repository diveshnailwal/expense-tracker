import { z } from 'zod'
import { CategoryType } from '../enums'

export const createCategorySchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(50),
  type: z.enum(CategoryType),
  icon: z.string().optional(),
  color: z.string().optional()
})

// The type can't change: the category's transactions and budgets depend on it
export const updateCategorySchema = createCategorySchema
  .pick({ name: true, icon: true, color: true })
  .partial()

export const categoryQuerySchema = z.object({
  type: z.enum(CategoryType).optional()
})

export type CreateCategoryInput = z.infer<typeof createCategorySchema>
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>
export type CategoryQuery = z.infer<typeof categoryQuerySchema>
