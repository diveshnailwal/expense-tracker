import { Request, Response } from 'express'
import { AuthRequest } from '../middleware/auth'
import { registerSchema, loginSchema, refreshTokenSchema } from '@expense/shared'
import * as authService from '../services/authService'

// POST /api/auth/register
export const register = async (req: Request, res: Response) => {
  const input = registerSchema.parse(req.body)
  const result = await authService.register(input)
  res.status(201).json({ message: 'User registered successfully', ...result })
}

// POST /api/auth/login
export const login = async (req: Request, res: Response) => {
  const input = loginSchema.parse(req.body)
  const result = await authService.login(input)
  res.status(200).json({ message: 'Login successful', ...result })
}

// POST /api/auth/refresh
export const refresh = async (req: Request, res: Response) => {
  const { refreshToken } = refreshTokenSchema.parse(req.body)
  const tokens = await authService.refresh(refreshToken)
  res.status(200).json(tokens)
}

// POST /api/auth/logout
export const logout = async (req: Request, res: Response) => {
  const { refreshToken } = refreshTokenSchema.parse(req.body)
  await authService.logout(refreshToken)
  res.status(200).json({ message: 'Logged out' })
}

// GET /api/auth/me
export const me = async (req: AuthRequest, res: Response) => {
  const user = await authService.getMe(req.userId!)
  res.status(200).json(user)
}
