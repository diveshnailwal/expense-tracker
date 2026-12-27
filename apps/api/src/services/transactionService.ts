import prisma from '../lib/prisma'
import { Prisma, TransactionType } from '../generated/prisma/client'
import { AppError } from '../utils/AppError'
import { findOwnedAccount, findAccessibleCategory } from '../utils/ownership'
import type {
  CreateTransactionInput,
  UpdateTransactionInput,
  TransactionQuery
} from '@expense/shared'

import { encodeCursor, decodeCursor } from '../utils/cursor'

// Relations returned with every transaction
const withRelations = {
  account: true,
  toAccount: true,
  category: true
} satisfies Prisma.TransactionInclude

// ---------- Balance logic (the only place that knows how a transaction moves money) ----------

type BalanceInput = {
  type: TransactionType
  accountId: number
  toAccountId: number | null
  amount: Prisma.Decimal
}

// Pure function: which account changes by how much. No DB here, so it's easy to unit test.
export const balanceChanges = (
  t: BalanceInput
): Array<[accountId: number, delta: Prisma.Decimal]> => {
  switch (t.type) {
    case 'income':
      return [[t.accountId, t.amount]]
    case 'expense':
      return [[t.accountId, t.amount.negated()]]
    case 'transfer':
      if (!t.toAccountId) throw new Error('Transfer is missing toAccountId')
      return [
        [t.accountId, t.amount.negated()],
        [t.toAccountId, t.amount]
      ]
  }
}

// 'apply' when a transaction is added, 'reverse' when it's removed (or before it's edited)
const updateBalances = async (
  tx: Prisma.TransactionClient,
  t: BalanceInput,
  direction: 'apply' | 'reverse'
) => {
  for (const [accountId, delta] of balanceChanges(t)) {
    await tx.account.update({
      where: { id: accountId },
      data: { balance: { increment: direction === 'apply' ? delta : delta.negated() } }
    })
  }
}

// ---------- Service functions (no req/res — just data in, data out) ----------

const findOwnedTransaction = async (userId: number, id: number) => {
  const transaction = await prisma.transaction.findFirst({ where: { id, userId } })
  if (!transaction) throw new AppError(404, 'Transaction not found')
  return transaction
}

// The row this user already created with this clientId (null = none yet)
const findByClientId = (userId: number, clientId: string) =>
  prisma.transaction.findUnique({
    where: { userId_clientId: { userId, clientId } },
    include: withRelations
  })

export const createTransaction = async (userId: number, input: CreateTransactionInput) => {
  const { accountId, categoryId, type, clientId } = input
  const toAccountId = type === 'transfer' ? input.toAccountId! : null // ! is safe: schema refine guarantees it

  // Seen this clientId before (the app retried after a timeout, or sent a queued save again):
  // the first request already created it → answer with that row, don't add (or charge) it twice
  if (clientId) {
    const existing = await findByClientId(userId, clientId)
    if (existing) return existing
  }

  // Every id sent by the client must belong to this user
  await findOwnedAccount(userId, accountId)
  await findAccessibleCategory(userId, categoryId)
  if (toAccountId) await findOwnedAccount(userId, toAccountId)

  const amount = new Prisma.Decimal(input.amount)

  try {
    // All-or-nothing: if a balance update fails, the transaction row is rolled back too
    return await prisma.$transaction(async (tx) => {
      const transaction = await tx.transaction.create({
        data: {
          userId,
          accountId,
          toAccountId,
          categoryId,
          type,
          amount,
          note: input.note,
          merchant: input.merchant,
          date: input.date ?? new Date(),
          source: input.source ?? 'manual',
          clientId
        },
        include: withRelations
      })

      await updateBalances(tx, transaction, 'apply')
      return transaction
    })
  } catch (err) {
    // Two copies at the same moment: both passed the check above, the unique index let only
    // one in. This one's DB transaction (balance update included) was rolled back → return the winner
    if (clientId && err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      const existing = await findByClientId(userId, clientId)
      if (existing) return existing
    }
    throw err
  }
}
// Newest first. Returns one page + a cursor for the next page (null = no more).
export const listTransactions = async (userId: number, query: TransactionQuery) => {
  const { type, accountId, categoryId, from, to, q, cursor, limit } = query

  // Each entry is one condition; they are all ANDed together
  const filters: Prisma.TransactionWhereInput[] = [
    { userId, type, categoryId, date: { gte: from, lt: to } }
  ]

  // An account's list should also show transfers coming INTO it
  if (accountId) {
    filters.push({ OR: [{ accountId }, { toAccountId: accountId }] })
  }

  // Search: note, merchant or category name. Most quick-added expenses have no note,
  // so without the category, searching "food" would find nothing
  if (q) {
    filters.push({
      OR: [
        { note: { contains: q, mode: 'insensitive' } },
        { merchant: { contains: q, mode: 'insensitive' } },
        { category: { name: { contains: q, mode: 'insensitive' } } }
      ]
    })
  }

  // Keyset pagination: only rows that come AFTER the cursor in (date desc, id desc) order
  if (cursor) {
    const c = decodeCursor(cursor)
    filters.push({
      OR: [{ date: { lt: c.date } }, { date: c.date, id: { lt: c.id } }]
    })
  }

  // Fetch one extra row — if it exists, there is a next page
  const rows = await prisma.transaction.findMany({
    where: { AND: filters },
    include: withRelations,
    orderBy: [{ date: 'desc' }, { id: 'desc' }],
    take: limit + 1
  })

  const hasMore = rows.length > limit
  const items = hasMore ? rows.slice(0, limit) : rows
  const last = items[items.length - 1]

  return { items, nextCursor: hasMore ? encodeCursor(last) : null }
}

export const getTransaction = async (userId: number, id: number) => {
  const transaction = await prisma.transaction.findFirst({
    where: { id, userId },
    include: withRelations
  })
  if (!transaction) throw new AppError(404, 'Transaction not found')
  return transaction
}

export const updateTransaction = async (
  userId: number,
  id: number,
  input: UpdateTransactionInput
) => {
  const existing = await findOwnedTransaction(userId, id)
  if (input.categoryId) await findAccessibleCategory(userId, input.categoryId)

  const newAmount = input.amount ? new Prisma.Decimal(input.amount) : existing.amount

  return prisma.$transaction(async (tx) => {
    // Undo the old effect, then apply the new one — works for every type, including transfer
    await updateBalances(tx, existing, 'reverse')
    await updateBalances(tx, { ...existing, amount: newAmount }, 'apply')

    // Undefined fields are skipped by Prisma
    return tx.transaction.update({
      where: { id },
      data: {
        amount: newAmount,
        note: input.note,
        merchant: input.merchant,
        categoryId: input.categoryId,
        date: input.date
      },
      include: withRelations
    })
  })
}

export const deleteTransaction = async (userId: number, id: number) => {
  const existing = await findOwnedTransaction(userId, id)

  await prisma.$transaction(async (tx) => {
    await updateBalances(tx, existing, 'reverse')
    await tx.transaction.delete({ where: { id } })
  })
}
