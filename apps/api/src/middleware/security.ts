import cors from 'cors'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'

// Safe default response headers (and no `X-Powered-By: Express`)
export const securityHeaders = helmet()

// CORS only matters for websites running in a browser. The mobile app sends no
// `Origin` header, so it is never blocked. CORS_ORIGINS = comma-separated list,
// e.g. "https://app.example.com,http://localhost:5173". Empty = no website allowed.
const allowedOrigins = (process.env.CORS_ORIGINS ?? '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

export const corsPolicy = cors({ origin: allowedOrigins })

// Slows down password guessing on login/register: 10 failed tries per IP per 15 min.
// Successful requests don't count, so a normal user never hits it.
// Counts live in memory: they reset when the server restarts.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again in 15 minutes.' }
})
