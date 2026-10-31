import { Response } from 'express'
import { AuthRequest } from '../middleware/auth'
import { idParamSchema } from '../schemas/common'
import { createAccountSchema, updateAccountSchema } from '../schemas/account'
import * as accountService from '../services/accountService'

// POST /api/accounts
export const createAccount = async (req: AuthRequest, res: Response) => {
  const input = createAccountSchema.parse(req.body)
  const account = await accountService.createAccount(req.userId!, input)
  res.status(201).json(account)
}

// GET /api/accounts
export const getAccounts = async (req: AuthRequest, res: Response) => {
  const accounts = await accountService.listAccounts(req.userId!)
  res.status(200).json(accounts)
}

// PUT /api/accounts/:id
export const updateAccount = async (req: AuthRequest, res: Response) => {
  const { id } = idParamSchema.parse(req.params)
  const input = updateAccountSchema.parse(req.body)
  const account = await accountService.updateAccount(req.userId!, id, input)
  res.status(200).json(account)
}

// DELETE /api/accounts/:id  (soft delete — archive instead)
export const archiveAccount = async (req: AuthRequest, res: Response) => {
  const { id } = idParamSchema.parse(req.params)
  await accountService.archiveAccount(req.userId!, id)
  res.status(200).json({ message: 'Account archived' })
}
