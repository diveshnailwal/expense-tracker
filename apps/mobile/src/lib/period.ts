import { monthYearQuerySchema } from '@expense/shared'

export type Period = { month: number; year: number }

// Budget screens get the month in the URL (?month=12&year=2026), as strings.
// Returns null when they are missing or wrong, so the screen can say "not found".
export function parsePeriod(month: string | undefined, year: string | undefined): Period | null {
  const result = monthYearQuerySchema.required().safeParse({ month, year })
  return result.success ? result.data : null
}
