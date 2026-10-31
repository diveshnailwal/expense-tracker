import prisma from '../lib/prisma'
import { Prisma } from '../generated/prisma/client'
import { findOwnedAccount } from '../utils/ownership'
import type { CreateAccountInput, UpdateAccountInput } from '../schemas/account'

export const createAccount = (userId: number, input: CreateAccountInput) =>
  prisma.account.create({
    data: { ...input, balance: new Prisma.Decimal(input.balance), userId }
  })

export const listAccounts = (userId: number) =>
  prisma.account.findMany({
    where: { userId, isArchived: false },
    orderBy: { createdAt: 'asc' }
  })

export const updateAccount = async (userId: number, id: number, input: UpdateAccountInput) => {
  await findOwnedAccount(userId, id)
  // Prisma skips fields that are undefined, so only the sent fields get updated
  return prisma.account.update({ where: { id }, data: input })
}

// Soft delete — the account's transactions still point to it
export const archiveAccount = async (userId: number, id: number) => {
  await findOwnedAccount(userId, id)
  await prisma.account.update({ where: { id }, data: { isArchived: true } })
}
