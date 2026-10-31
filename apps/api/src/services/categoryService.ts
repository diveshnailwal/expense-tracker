import prisma from '../lib/prisma'
import { AppError } from '../utils/AppError'
import type { CreateCategoryInput, CategoryQuery } from '../schemas/category'

export const createCategory = (userId: number, input: CreateCategoryInput) =>
  prisma.category.create({ data: { ...input, userId } })

// User's own categories + system categories (userId null)
export const listCategories = (userId: number, { type }: CategoryQuery) =>
  prisma.category.findMany({
    where: { OR: [{ userId }, { userId: null }], type },
    orderBy: { name: 'asc' }
  })

export const deleteCategory = async (userId: number, id: number) => {
  // Only the user's own categories — system categories can't be deleted
  const category = await prisma.category.findFirst({ where: { id, userId } })
  if (!category) throw new AppError(404, 'Category not found')

  // If transactions/budgets still use it, Prisma throws P2003 → errorHandler sends 409
  await prisma.category.delete({ where: { id } })
}
