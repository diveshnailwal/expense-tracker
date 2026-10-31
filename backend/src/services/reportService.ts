import prisma from '../lib/prisma'
import { Prisma } from '../generated/prisma/client'
import type { MonthYearQuery } from '../schemas/common'

const ZERO = new Prisma.Decimal(0)

// Sum of income or expense for a user in [start, end)
const sumByType = async (userId: number, type: 'income' | 'expense', start: Date, end: Date) => {
  const result = await prisma.transaction.aggregate({
    where: { userId, type, date: { gte: start, lt: end } },
    _sum: { amount: true }
  })
  return result._sum.amount ?? ZERO
}

// Dashboard: total balance, this month's income/expense, recent transactions
export const getSummary = async (userId: number) => {
  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1)

  const [accounts, income, expense, recentTransactions] = await Promise.all([
    prisma.account.findMany({
      where: { userId, isArchived: false },
      select: { id: true, name: true, type: true, balance: true, currency: true }
    }),
    sumByType(userId, 'income', monthStart, monthEnd),
    sumByType(userId, 'expense', monthStart, monthEnd),
    prisma.transaction.findMany({
      where: { userId },
      include: { account: true, category: true },
      orderBy: { date: 'desc' },
      take: 5
    })
  ])

  return {
    totalBalance: accounts.reduce((sum, a) => sum.plus(a.balance), ZERO),
    accounts,
    currentMonth: { income, expense, savings: income.minus(expense) },
    recentTransactions
  }
}

// How much was spent per category in a month — for the pie chart
export const getCategoryBreakdown = async (userId: number, { month, year }: MonthYearQuery) => {
  const now = new Date()
  const m = month ?? now.getMonth() + 1
  const y = year ?? now.getFullYear()

  const breakdown = await prisma.transaction.groupBy({
    by: ['categoryId'],
    where: {
      userId,
      type: 'expense',
      date: { gte: new Date(y, m - 1, 1), lt: new Date(y, m, 1) }
    },
    _sum: { amount: true }
  })

  // Attach category names
  const categories = await prisma.category.findMany({
    where: { id: { in: breakdown.map((b) => b.categoryId) } },
    select: { id: true, name: true, icon: true, color: true }
  })

  return breakdown.map((b) => ({
    category: categories.find((c) => c.id === b.categoryId),
    total: b._sum.amount ?? ZERO
  }))
}

// Last 6 months of income vs expense — for the line chart
export const getMonthlyTrend = async (userId: number) => {
  const now = new Date()

  const months = Array.from({ length: 6 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1)
    return { month: date.getMonth() + 1, year: date.getFullYear() }
  })

  return Promise.all(
    months.map(async ({ month, year }) => {
      const start = new Date(year, month - 1, 1)
      const end = new Date(year, month, 1)

      const [income, expense] = await Promise.all([
        sumByType(userId, 'income', start, end),
        sumByType(userId, 'expense', start, end)
      ])

      return { month, year, income, expense }
    })
  )
}
