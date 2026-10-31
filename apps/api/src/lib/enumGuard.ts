// Compile-time check: shared enums (used by mobile/web) must match the Prisma enums (DB).
// If someone adds a value to one but not the other, `pnpm typecheck` fails right here.
// Nothing in this file runs — it only exists for the type checker.
import type * as Db from '../generated/prisma/enums'
import type * as Shared from '@expense/shared'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
type Assert<T extends true> = T

export type EnumGuard = [
  Assert<Same<Db.AccountType, Shared.AccountType>>,
  Assert<Same<Db.TransactionType, Shared.TransactionType>>,
  Assert<Same<Db.CategoryType, Shared.CategoryType>>,
  Assert<Same<Db.TransactionSource, Shared.TransactionSource>>
]
