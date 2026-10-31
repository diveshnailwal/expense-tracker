import { Response } from 'express'
import { AuthRequest } from '../middleware/auth'
import { idParamSchema, monthYearQuerySchema } from '../schemas/common'
import { createBudgetSchema, updateBudgetSchema } from '../schemas/budget'
import * as budgetService from '../services/budgetService'

// POST /api/budgets
export const createBudget = async (req: AuthRequest, res: Response) => {
  const input = createBudgetSchema.parse(req.body)
  const budget = await budgetService.createBudget(req.userId!, input)
  res.status(201).json(budget)
}

// GET /api/budgets?month=5&year=2026
export const getBudgets = async (req: AuthRequest, res: Response) => {
  const query = monthYearQuerySchema.parse(req.query)
  const budgets = await budgetService.listBudgets(req.userId!, query)
  res.status(200).json(budgets)
}

// PUT /api/budgets/:id
export const updateBudget = async (req: AuthRequest, res: Response) => {
  const { id } = idParamSchema.parse(req.params)
  const input = updateBudgetSchema.parse(req.body)
  const budget = await budgetService.updateBudget(req.userId!, id, input)
  res.status(200).json(budget)
}
