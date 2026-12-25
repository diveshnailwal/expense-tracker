import prisma from '../lib/prisma'
import { Prisma } from '../generated/prisma/client'
import { AppError } from '../utils/AppError'
import { findAccessibleCategory } from '../utils/ownership'
import type { CreateBudgetInput, UpdateBudgetInput } from '@expense/shared'
import type { MonthYearQuery } from '@expense/shared'

export const createBudget = async (userId: number, input: CreateBudgetInput) => {
  const { categoryId, month, year } = input

  await findAccessibleCategory(userId, categoryId)

  const existing = await prisma.budget.findFirst({ where: { userId, categoryId, month, year } })
  if (existing) throw new AppError(409, 'Budget already exists for this category and month')

  return prisma.budget.create({
    data: { userId, categoryId, month, year, amount: new Prisma.Decimal(input.amount) },
    include: { category: true }
  })
}

export const listBudgets = async (userId: number, { month, year }: MonthYearQuery) => {
  const budgets = await prisma.budget.findMany({
    where: { userId, month, year },
    include: { category: true },
    orderBy: { createdAt: 'asc' }
  })

  // For each budget, also fetch how much was spent that month in that category
  return Promise.all(
    budgets.map(async (budget) => {
      const spent = await prisma.transaction.aggregate({
        where: {
          userId,
          categoryId: budget.categoryId,
          type: 'expense',
          date: {
            gte: new Date(budget.year, budget.month - 1, 1),
            lt: new Date(budget.year, budget.month, 1)
          }
        },
        _sum: { amount: true }
      })

      const spentAmount = spent._sum.amount ?? new Prisma.Decimal(0)

      return {
        ...budget,
        spent: spentAmount,
        remaining: budget.amount.minus(spentAmount)
      }
    })
  )
}

// Someone else's budget looks exactly like a missing one (404), so ids can't be probed
const findOwnedBudget = async (userId: number, id: number) => {
  const budget = await prisma.budget.findFirst({ where: { id, userId } })
  if (!budget) throw new AppError(404, 'Budget not found')
  return budget
}

export const updateBudget = async (userId: number, id: number, input: UpdateBudgetInput) => {
  await findOwnedBudget(userId, id)

  return prisma.budget.update({
    where: { id },
    data: { amount: new Prisma.Decimal(input.amount) },
    include: { category: true }
  })
}

// A real delete: a budget is only a plan, no transaction points to it
export const deleteBudget = async (userId: number, id: number) => {
  await findOwnedBudget(userId, id)
  await prisma.budget.delete({ where: { id } })
}
