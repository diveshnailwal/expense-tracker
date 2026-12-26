import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/env'

// Extend Express's Request type to include userId
export interface AuthRequest extends Request {
  userId?: number
}

const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  // 1. Get the token from the Authorization header
  // Expected format: "Bearer eyJhbGci..."
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: 'No token provided' })
    return
  }

  const token = authHeader.split(' ')[1] // extract just the token part

  // 2. Verify the token
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { userId: number }
    req.userId = decoded.userId // attach userId to request for use in controllers
    next() // move on to the actual route handler
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' })
  }
}

export default authMiddleware
