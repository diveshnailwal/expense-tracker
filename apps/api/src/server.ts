import express from 'express'
import authRoutes from './routes/auth'
import accountRoutes from './routes/account'
import categoryRoutes from './routes/category'
import transactionRoutes from './routes/transaction'
import budgetRoutes from './routes/budget'
import reportRoutes from './routes/report'
import { notFoundHandler, errorHandler } from './middleware/errorHandler'
import { securityHeaders, corsPolicy } from './middleware/security'
import { env } from './config/env'

const app = express()

// How many proxies (load balancers) sit in front of the app. Locally 0. On a host like
// Render it's 1+, and then req.ip must come from X-Forwarded-For or every user looks
// like the same IP (the proxy) to the rate limiter.
app.set('trust proxy', env.TRUST_PROXY)

app.use(securityHeaders)
app.use(corsPolicy)
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/accounts', accountRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/transactions', transactionRoutes)
app.use('/api/budgets', budgetRoutes)
app.use('/api/reports', reportRoutes)

// Lets clients (and later the deploy platform) check the API is up
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

// TEMPORARY (Step 9.5c): shows which IP the app sees, to set TRUST_PROXY. Remove after.
// app.get('/api/debug/ip', (req, res) => {
//   res.json({ ip: req.ip, ips: req.ips, forwardedFor: req.headers['x-forwarded-for'] ?? null })
// })

app.get('/', (_req, res) => {
  res.json({ message: 'Expense Tracker API is running' })
})

// Must be registered LAST — after every route
app.use(notFoundHandler)
app.use(errorHandler)

export default app
