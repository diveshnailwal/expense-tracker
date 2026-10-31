import { Response } from 'express'
import { AuthRequest } from '../middleware/auth'
import { monthYearQuerySchema } from '../schemas/common'
import * as reportService from '../services/reportService'

// GET /api/reports/summary
export const getSummary = async (req: AuthRequest, res: Response) => {
  const summary = await reportService.getSummary(req.userId!)
  res.status(200).json(summary)
}

// GET /api/reports/category-breakdown?month=5&year=2026
export const getCategoryBreakdown = async (req: AuthRequest, res: Response) => {
  const query = monthYearQuerySchema.parse(req.query)
  const breakdown = await reportService.getCategoryBreakdown(req.userId!, query)
  res.status(200).json(breakdown)
}

// GET /api/reports/monthly-trend
export const getMonthlyTrend = async (req: AuthRequest, res: Response) => {
  const trend = await reportService.getMonthlyTrend(req.userId!)
  res.status(200).json(trend)
}
