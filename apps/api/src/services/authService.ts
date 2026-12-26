import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import prisma from '../lib/prisma'
import { env } from '../config/env'
import { Prisma, User } from '../generated/prisma/client'
import { AppError } from '../utils/AppError'
import { DEFAULT_CATEGORIES } from '../constants/defaultCategories'
import type { RegisterInput, LoginInput } from '@expense/shared'

const ACCESS_TOKEN_TTL = '15m'
const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000 // 30 days

// ---------- Token helpers ----------

const signAccessToken = (userId: number) =>
  jwt.sign({ userId }, env.JWT_SECRET, { expiresIn: ACCESS_TOKEN_TTL })

// Refresh tokens are random strings (not JWTs) — the DB row is the source of truth
// SHA-256 (not bcrypt): the token is already 256 random bits, and we need to look it up by hash
const hashToken = (token: string) => crypto.createHash('sha256').update(token).digest('hex')

// Creates a new access + refresh token pair. Pass `tx` to make it part of a DB transaction.
const issueTokens = async (db: Prisma.TransactionClient, userId: number) => {
  const refreshToken = crypto.randomBytes(32).toString('base64url')

  await db.refreshToken.create({
    data: {
      userId,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS)
    }
  })

  return { accessToken: signAccessToken(userId), refreshToken }
}

// Never send the password hash to the client
const toPublicUser = (user: User) => ({ id: user.id, name: user.name, email: user.email })

// ---------- Service functions ----------

export const register = async ({ name, email, password }: RegisterInput) => {
  const existingUser = await prisma.user.findUnique({ where: { email } })
  if (existingUser) throw new AppError(409, 'Email already in use')

  const hashedPassword = await bcrypt.hash(password, 10)

  // User + default categories + Cash account + first tokens in ONE DB transaction
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: { name, email, password: hashedPassword }
    })

    await tx.category.createMany({
      data: DEFAULT_CATEGORIES.map((c) => ({ ...c, userId: user.id }))
    })

    await tx.account.create({
      data: { name: 'Cash', type: 'cash', userId: user.id }
    })

    const tokens = await issueTokens(tx, user.id)
    return { ...tokens, user: toPublicUser(user) }
  })
}

export const login = async ({ email, password }: LoginInput) => {
  const user = await prisma.user.findUnique({ where: { email } })

  // Same message for "no such user" and "wrong password" — don't reveal which emails exist
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new AppError(401, 'Invalid email or password')
  }

  const tokens = await issueTokens(prisma, user.id)
  return { ...tokens, user: toPublicUser(user) }
}

// Exchange a refresh token for a new pair. The old one stops working (rotation).
export const refresh = async (refreshToken: string) => {
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashToken(refreshToken) }
  })
  if (!stored) throw new AppError(401, 'Invalid refresh token')

  // Already used → someone is replaying an old token → assume theft, log out everywhere
  if (stored.revokedAt) {
    await prisma.refreshToken.updateMany({
      where: { userId: stored.userId, revokedAt: null },
      data: { revokedAt: new Date() }
    })
    throw new AppError(401, 'Refresh token reuse detected, please log in again')
  }

  if (stored.expiresAt < new Date()) throw new AppError(401, 'Refresh token expired')

  return prisma.$transaction(async (tx) => {
    // Revoke only if still active — check + update in ONE query, so two requests
    // racing with the same token can't both get a new pair
    const { count } = await tx.refreshToken.updateMany({
      where: { id: stored.id, revokedAt: null },
      data: { revokedAt: new Date() }
    })
    if (count === 0) throw new AppError(401, 'Refresh token already used')

    return issueTokens(tx, stored.userId)
  })
}

// Revoke one refresh token (this device). Idempotent — unknown/old tokens are not an error.
export const logout = async (refreshToken: string) => {
  await prisma.refreshToken.updateMany({
    where: { tokenHash: hashToken(refreshToken), revokedAt: null },
    data: { revokedAt: new Date() }
  })
}

export const getMe = async (userId: number) => {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) throw new AppError(404, 'User not found')
  return toPublicUser(user)
}
