import { Router } from 'express'
import { createBudget, getBudgets, updateBudget } from '../controllers/budgetController'
import authMiddleware from '../middleware/auth'

const router = Router()

router.use(authMiddleware)

router.post('/', createBudget)
router.get('/', getBudgets)
router.put('/:id', updateBudget)

export default router
