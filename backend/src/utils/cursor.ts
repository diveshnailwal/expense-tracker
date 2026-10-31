import { z } from 'zod'
import { AppError } from './AppError'

// A cursor points at the last row of the previous page.
// We need both date and id: many transactions can share the same date.
type Cursor = { date: Date; id: number }

const cursorSchema = z.object({
  date: z.coerce.date(),
  id: z.number().int().positive()
})

// Opaque to the client: base64url(JSON) — they just send back what we gave them
export const encodeCursor = ({ date, id }: Cursor) =>
  Buffer.from(JSON.stringify({ date, id })).toString('base64url')

export const decodeCursor = (cursor: string): Cursor => {
  try {
    return cursorSchema.parse(JSON.parse(Buffer.from(cursor, 'base64url').toString()))
  } catch {
    throw new AppError(400, 'Invalid cursor')
  }
}
