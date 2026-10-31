import { z } from 'zod'
import { CategoryType } from '../generated/prisma/client'

export const createCategorySchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(50),
  type: z.enum(CategoryType),
  icon: z.string().optional(),
  color: z.string().optional()
})

export const categoryQuerySchema = z.object({
  type: z.enum(CategoryType).optional()
})



export type CreateCategoryInput = z.infer<typeof createCategorySchema>
export type CategoryQuery = z.infer<typeof categoryQuerySchema>
