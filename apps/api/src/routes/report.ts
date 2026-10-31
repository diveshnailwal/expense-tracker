import { Router } from 'express'
import { getSummary, getCategoryBreakdown, getMonthlyTrend } from '../controllers/reportController'
import authMiddleware from '../middleware/auth'

const router = Router()

router.use(authMiddleware)

router.get('/summary', getSummary)
router.get('/category-breakdown', getCategoryBreakdown)
router.get('/monthly-trend', getMonthlyTrend)

export default router
