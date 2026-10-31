import { z } from 'zod'

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(50),
  email: z.email().toLowerCase(),
  // bcrypt silently ignores everything after 72 bytes
  password: z.string().min(6, 'Password must be at least 6 characters').max(72)
})

export const loginSchema = z.object({
  email: z.email().toLowerCase(),
  // Don't enforce length rules on login — just require something
  password: z.string().min(1, 'Password is required')
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>



export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'refreshToken is required')
})

export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>
