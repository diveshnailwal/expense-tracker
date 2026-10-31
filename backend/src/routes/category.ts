import { Router } from 'express'
import { createCategory, getCategories, deleteCategory } from '../controllers/categoryController'
import authMiddleware from '../middleware/auth'

const router = Router()

router.use(authMiddleware)

router.post('/', createCategory)
router.get('/', getCategories)
router.delete('/:id', deleteCategory)

export default router
