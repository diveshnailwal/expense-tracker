import { Router } from 'express'
import {
  createAccount,
  getAccounts,
  updateAccount,
  archiveAccount
} from '../controllers/accountController'
import authMiddleware from '../middleware/auth'

const router = Router()

router.use(authMiddleware)

router.post('/', createAccount)
router.get('/', getAccounts)
router.put('/:id', updateAccount)
router.delete('/:id', archiveAccount)

export default router
