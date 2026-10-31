import prisma from '../lib/prisma'
import { AppError } from './AppError'

// An id coming from the client is just a number — always check it belongs to this user

export const findOwnedAccount = async (userId: number, accountId: number) => {
  const account = await prisma.account.findFirst({
    where: { id: accountId, userId, isArchived: false }
  })
  if (!account) throw new AppError(404, 'Account not found')
  return account
}

// User's own categories + system categories (userId null)
export const findAccessibleCategory = async (userId: number, categoryId: number) => {
  const category = await prisma.category.findFirst({
    where: { id: categoryId, OR: [{ userId }, { userId: null }] }
  })
  if (!category) throw new AppError(404, 'Category not found')
  return category
}
