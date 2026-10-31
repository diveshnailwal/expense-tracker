import { Response } from 'express'
import { AuthRequest } from '../middleware/auth'
import { idParamSchema } from '../schemas/common'
import {
  createTransactionSchema,
  updateTransactionSchema,
  transactionQuerySchema
} from '../schemas/transaction'
import * as transactionService from '../services/transactionService'

// Controller = HTTP only: parse input → call service → send response

// POST /api/transactions
export const createTransaction = async (req: AuthRequest, res: Response) => {
  const input = createTransactionSchema.parse(req.body)
  const transaction = await transactionService.createTransaction(req.userId!, input)
  res.status(201).json(transaction)
}

// GET /api/transactions
export const getTransactions = async (req: AuthRequest, res: Response) => {
  const query = transactionQuerySchema.parse(req.query)
  const result = await transactionService.listTransactions(req.userId!, query)
  res.status(200).json(result)
}

// GET /api/transactions/:id
export const getTransaction = async (req: AuthRequest, res: Response) => {
  const { id } = idParamSchema.parse(req.params)
  const transaction = await transactionService.getTransaction(req.userId!, id)
  res.status(200).json(transaction)
}

// PUT /api/transactions/:id
export const updateTransaction = async (req: AuthRequest, res: Response) => {
  const { id } = idParamSchema.parse(req.params)
  const input = updateTransactionSchema.parse(req.body)
  const transaction = await transactionService.updateTransaction(req.userId!, id, input)
  res.status(200).json(transaction)
}

// DELETE /api/transactions/:id
export const deleteTransaction = async (req: AuthRequest, res: Response) => {
  const { id } = idParamSchema.parse(req.params)
  await transactionService.deleteTransaction(req.userId!, id)
  res.status(200).json({ message: 'Transaction deleted' })
}
