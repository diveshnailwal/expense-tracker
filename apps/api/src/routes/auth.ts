import { Router } from 'express'
import { register, login, refresh, logout, me } from '../controllers/authController'
import authMiddleware from '../middleware/auth'
import { authLimiter } from '../middleware/security'

const router = Router()

router.post('/register', authLimiter, register)
router.post('/login', authLimiter, login)
router.post('/refresh', refresh)
router.post('/logout', logout) // no authMiddleware: the access token may already be expired
router.get('/me', authMiddleware, me)

export default router
