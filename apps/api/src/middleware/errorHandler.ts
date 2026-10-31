import { Request, Response, NextFunction } from 'express'
import { Prisma } from '../generated/prisma/client'
import { AppError } from '../utils/AppError'
import { ZodError } from 'zod'


// Prisma error codes → [status, message] we can safely show the client
const PRISMA_ERRORS: Record<string, [number, string]> = {
  P2002: [409, 'Record already exists'],              // unique constraint
  P2003: [409, 'This record is linked to other data'], // foreign key
  P2025: [404, 'Record not found']                     // update/delete on missing row
}

// Any request that didn't match a route ends up here
export const notFoundHandler = (req: Request, _res: Response, next: NextFunction) => {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`))
}

// Express treats a middleware with 4 params as an error handler — keep `_next` even if unused
export const errorHandler = (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  // 1. Errors we threw on purpose
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ message: err.message })
    return
  }

    // 2. Invalid input (thrown by schema.parse)
  if (err instanceof ZodError) {
    res.status(400).json({
      message: 'Validation failed',
      errors: err.issues.map((i) => ({ field: i.path.join('.') || 'body', message: i.message }))
    })
    return
  }



  // 2. Known Prisma errors
  if (err instanceof Prisma.PrismaClientKnownRequestError && PRISMA_ERRORS[err.code]) {
    const [status, message] = PRISMA_ERRORS[err.code]
    res.status(status).json({ message })
    return
  }

  // 3. Malformed JSON body (thrown by express.json())
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ message: 'Invalid JSON body' })
    return
  }

  // 4. Anything else is a bug — log everything, tell the client nothing
  console.error(err)
  res.status(500).json({ message: 'Internal server error' })
}
