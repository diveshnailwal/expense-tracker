import prisma from '../lib/prisma'
import { AppError } from '../utils/AppError'
import type { CreateCategoryInput, CategoryQuery, UpdateCategoryInput } from '@expense/shared'

export const createCategory = (userId: number, input: CreateCategoryInput) =>
  prisma.category.create({ data: { ...input, userId } })

// User's own categories + system categories (userId null)
export const listCategories = (userId: number, { type }: CategoryQuery) =>
  prisma.category.findMany({
    where: { OR: [{ userId }, { userId: null }], type },
    orderBy: { name: 'asc' }
  })

// Only the user's own categories: system ones (userId null) can't be changed or deleted
const findOwnCategory = async (userId: number, id: number) => {
  const category = await prisma.category.findFirst({ where: { id, userId } })
  if (!category) throw new AppError(404, 'Category not found')
  return category
}

export const updateCategory = async (userId: number, id: number, input: UpdateCategoryInput) => {
  await findOwnCategory(userId, id)
  // Prisma skips fields that are undefined, so only the sent fields change
  return prisma.category.update({ where: { id }, data: input })
}

// "1 transaction", "3 budgets"
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

export const deleteCategory = async (userId: number, id: number) => {
  await findOwnCategory(userId, id)

  // Say exactly what still uses it, instead of the generic foreign-key 409
  const [transactions, budgets] = await Promise.all([
    prisma.transaction.count({ where: { categoryId: id } }),
    prisma.budget.count({ where: { categoryId: id } })
  ])
  if (transactions > 0 || budgets > 0) {
    const used = [
      transactions > 0 && count(transactions, 'transaction'),
      budgets > 0 && count(budgets, 'budget')
    ]
      .filter(Boolean)
      .join(' and ')
    throw new AppError(409, `Used by ${used}. Change or delete those first.`)
  }

  // Something added between the count and here still hits the FK → P2003 → 409
  await prisma.category.delete({ where: { id } })
}
