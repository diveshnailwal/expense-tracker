# Expense Tracker — Project Plan & Status

> **Read this first in every new chat.** It is the single source of truth for what is built, how it is built, what is left, and how we work.
> Last updated: 2026-12-21 · Latest commit: Step 6.1 (`a9be21d`)

---

## 1. What we are building

A personal expense tracker:

- **Mobile app** (Expo / React Native), the main product. It adds expenses in 3 taps and later auto-detects bank SMS on Android.
- **Web dashboard** (Vite + React). Read-only monitoring: charts, filters, CSV export.
- **API** (Express + Prisma + PostgreSQL), shared by both.

### Target user flow ("Rahul")

```
Signup → (auto: Cash account + 12 default categories)
  → Onboarding: add bank account (name, type, last4) → grant SMS permission (Android, optional)
Home → [+] → amount → category → account (defaults to last used) → Save
SMS "Rs.250 debited A/c XX1234 to SWIGGY"
  → parsed on device → sent as PENDING → notification "₹250 at Swiggy, Food?" → Confirm
  → balance updates only on confirm
Budget crosses 80% → push notification
Web → dashboard: charts, filters, table, export
```

---

## 2. How we work (rules for the assistant)

This is a **learning project**. The user is a developer with about 1 year of experience who wants to understand real-world code.

1. **One item at a time.** Never do a whole phase in one go.
2. **The user pastes the code.** Give code in chat with the exact file path and where to paste it. Do not edit project files, unless the user explicitly says "khud kar do" (do it yourself) for a fix.
3. **Replies in Hinglish, short and to the point.** No beginner basics, no quizzes.
4. After each step, explain briefly: **what changed → why → which pattern/concept → gotchas**.
5. **Verify before giving code.** Copy the repo to the scratchpad (`git archive HEAD | tar -x -C <scratch>`, plus copy `apps/api/.env`). Build and test there:
   - Use a throwaway DB `expense_tracker_scratch_test` (create it, `prisma migrate deploy`, drop it afterwards).
   - Run the scratch API on port **5001** (`DATABASE_URL=... PORT=5001 npx ts-node --transpile-only src/index.ts` from `apps/api`; do not use turbo, because turbo strips env vars).
   - **Never write to the user's real DB.** Read-only `psql` checks are fine.
6. When the user says "done": verify their work (`pnpm typecheck`, diff against the scratch version, `git status`), point out mistakes, then move on.
7. Confirm with the user before any DB migration. The user runs migrations and git commits themselves.
8. Give API test requests as `curl` commands (the user pastes them into Postman).

---

## 3. Tech stack & versions

| Area     | Choice                                                                                                                                                                     |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Monorepo | pnpm **12.16.1** workspaces + Turborepo **2.11**                                                                                                                           |
| API      | Node 25, Express **5**, TypeScript **6.0**, Prisma **7.10** (`@prisma/adapter-pg`, client generated to `apps/api/src/generated/prisma`), Zod **4**, jsonwebtoken, bcryptjs |
| DB       | PostgreSQL, local `expense_tracker` on `localhost:5432`                                                                                                                    |
| Mobile   | Expo SDK **58**, React Native 0.88, React 19.3, expo-router (`src/app`), expo-secure-store, axios                                                                          |
| Tooling  | ESLint 10 (flat config, typescript-eslint with type-aware rules), Prettier 3, Husky 9 + lint-staged                                                                        |
| Planned  | React Query, Zustand, react-hook-form, FlashList, MMKV, victory-native, NativeWind/Tamagui, Sentry, EAS                                                                    |

Test devices: the user has a **physical Android and iPhone** and uses **Expo Go** on both. The Mac also has the iOS Simulator and Android SDK/emulator. Android is primary (SMS is Android-only).

---

## 4. Repo layout

```
expense-tracker/
├── apps/
│   ├── api/                 @expense/api   — Express API
│   │   ├── prisma/          schema.prisma + migrations
│   │   └── src/
│   │       ├── routes/       → controllers/ (HTTP only: parse → call service → respond)
│   │       ├── services/     business logic (no req/res)
│   │       ├── middleware/   auth.ts (JWT), errorHandler.ts
│   │       ├── utils/        AppError, cursor (keyset pagination), ownership (IDOR checks)
│   │       ├── lib/          prisma client, enumGuard.ts (type-level enum sync check)
│   │       └── constants/    defaultCategories
│   └── mobile/              @expense/mobile — Expo app
│       └── src/
│           ├── app/          ONLY screens + _layout files (expo-router treats every file as a route)
│           │   ├── _layout.tsx   splash + restoreSession + Stack.Protected guards
│           │   ├── (auth)/       login, register (signed-out only)
│           │   └── (app)/        signed-in screens (index = temporary home with logout)
│           └── lib/
│               ├── api.ts        api client instance (SecureStore tokens, base URL, onSessionExpired)
│               ├── auth-store.ts Zustand: status + user, plain setters only (no API calls → no import cycle)
│               ├── session.ts    restoreSession / login / register / logout (API call → store)
│               └── form-errors.ts applyApiErrors(err, { setError, getValues }) for react-hook-form
├── packages/
│   ├── shared/              @expense/shared — Zod schemas + enums (used by API and apps)
│   └── api-client/          @expense/api-client — axios + token refresh + typed endpoints
├── docs/PROJECT_PLAN.md     ← this file
├── turbo.json, pnpm-workspace.yaml, eslint.config.mjs, .prettierrc, .husky/
```

`shared` and `api-client` are compiled with `tsc` to CommonJS `dist/` (gitignored). Apps import them via `workspace:*`.

---

## 5. Daily commands (run from the repo root)

| Command                                               | What it does                                                                          |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `pnpm dev`                                            | API (nodemon) + `tsc --watch` for shared & api-client. API on `http://localhost:5000` |
| `pnpm mobile`                                         | Builds mobile's deps, then `expo start` (QR code; run it in a **separate terminal**)  |
| `pnpm typecheck` / `pnpm lint`                        | All packages, cached by Turbo                                                         |
| `pnpm format`                                         | Prettier on everything                                                                |
| `pnpm --filter @expense/api db:migrate --name <name>` | `prisma migrate dev`                                                                  |
| `pnpm --filter @expense/api db:generate`              | Regenerate the Prisma client                                                          |
| `cd apps/mobile && npx expo install <pkg>`            | **Always** use this for Expo/RN packages (picks SDK-compatible versions)              |

The pre-commit hook runs `lint-staged` (eslint --fix + prettier on staged files) and then `pnpm typecheck`.

Env: `apps/api/.env` holds `PORT`, `DATABASE_URL` and `JWT_SECRET` (a strong 64-char secret). See `apps/api/.env.example`. Never commit `.env`.

---

## 6. API reference (current)

Base: `http://localhost:5000/api`. Everything except `/auth/*` (other than `/auth/me`) and `/health` needs `Authorization: Bearer <accessToken>`.

| Method         | Path                          | Notes                                                                                                                                                                                   |
| -------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET            | `/health`                     | `{ status: 'ok' }`                                                                                                                                                                      |
| POST           | `/auth/register`              | `{ name, email, password(6–72) }` → `{ message, accessToken, refreshToken, user }`. Seeds 12 categories + a Cash account in one DB transaction                                          |
| POST           | `/auth/login`                 | `{ email, password }` → same shape as register                                                                                                                                          |
| POST           | `/auth/refresh`               | `{ refreshToken }` → `{ accessToken, refreshToken }` (rotation; a reused token revokes ALL of that user's tokens)                                                                       |
| POST           | `/auth/logout`                | `{ refreshToken }` → revokes it (idempotent)                                                                                                                                            |
| GET            | `/auth/me`                    | `{ id, name, email }`                                                                                                                                                                   |
| GET/POST       | `/accounts`                   | create: `{ name, type: cash\|bank\|credit_card\|wallet, balance?, icon?, color? }`                                                                                                      |
| PUT/DELETE     | `/accounts/:id`               | update: name/icon/color only. Delete = archive (soft)                                                                                                                                   |
| GET/POST       | `/categories`                 | GET `?type=income\|expense` returns the user's + system (userId null) categories                                                                                                        |
| DELETE         | `/categories/:id`             | 409 if it is still used (FK)                                                                                                                                                            |
| GET/POST       | `/transactions`               | create: `{ accountId, categoryId, type, amount, toAccountId? (transfer), note?, merchant?, date?, source? }`                                                                            |
| GET            | `/transactions`               | `?type&accountId&categoryId&from&to&q&cursor&limit(1–100, default 20)` → `{ items, nextCursor }` (keyset, newest first; `accountId` also matches incoming transfers; `to` is exclusive) |
| GET/PUT/DELETE | `/transactions/:id`           | update: amount/note/merchant/categoryId/date. Balance is reversed and re-applied in one DB transaction                                                                                  |
| GET/POST       | `/budgets`                    | GET `?month&year` → each budget plus `spent`, `remaining`                                                                                                                               |
| PUT            | `/budgets/:id`                | `{ amount }`                                                                                                                                                                            |
| GET            | `/reports/summary`            | totalBalance, accounts, currentMonth { income, expense, savings }, recentTransactions(5)                                                                                                |
| GET            | `/reports/category-breakdown` | `?month&year`                                                                                                                                                                           |
| GET            | `/reports/monthly-trend`      | last 6 months                                                                                                                                                                           |

**Response conventions**

- Money (`amount`, `balance`, `spent`…) is a **string** in JSON (Prisma Decimal), e.g. `"250"`. Format it on the client.
- Errors are `{ message }`. Validation errors are `400 { message: 'Validation failed', errors: [{ field, message }] }`.
- Prisma P2002 → 409, P2003 → 409, P2025 → 404. Unknown errors → 500 `Internal server error` (details are only logged on the server).

Dev data in the real DB: user `john@example.com` (id 1) with Cash (id 1) and HDFC Bank (id 2).

---

## 7. What's DONE

### Phase 0 — Backend hardening ✅ (essential items)

| #   | Item                                               | Notes                                                                                                                                                        |
| --- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Money as `Decimal(12,2)`                           | Never `Float`. Use `.plus/.minus`, never `+`/`-`. Money stays a string from Zod to `new Prisma.Decimal()`                                                    |
| 2   | Balance logic on update/delete                     | Pure `balanceChanges()` + `updateBalances(tx, t, 'apply' \| 'reverse')` in `transactionService` (unit tests still pending)                                   |
| 5   | Access (15m) + refresh (30d) tokens                | Opaque refresh token, stored as a SHA-256 hash in the `RefreshToken` table; rotation + reuse detection; `/refresh`, `/logout`, `/me`                         |
| 7   | Zod validation                                     | Parsed **inside controllers** (`schema.parse(req.body)`), not in middleware, because Express 5 `req.query` is read-only and parsing in place keeps the types |
| 8   | AppError + central errorHandler + service layer    | Controllers never import prisma                                                                                                                              |
| 9   | Keyset cursor pagination                           | `utils/cursor.ts`, `(date desc, id desc)`, `limit+1` trick                                                                                                   |
| 10  | Index `@@index([userId, date, id])` on Transaction |                                                                                                                                                              |
| 13  | Seed defaults on register                          | Inside the same `$transaction` as user creation                                                                                                              |
| —   | IDOR fix                                           | `utils/ownership.ts`: every client-sent id (account, toAccount, category) is checked against the user                                                        |

### Phase 1 — Monorepo ✅

| Commit    | What                                                                                                             |
| --------- | ---------------------------------------------------------------------------------------------------------------- |
| `02e7ef5` | git init, root `.gitignore`, `.env.example`, weak JWT secret replaced                                            |
| `afcefab` | pnpm + Turborepo, `backend/` → `apps/api` (`@expense/api`)                                                       |
| `b937800` | `packages/shared`: Zod schemas + `as const` enums; `enumGuard.ts` makes typecheck fail if they drift from Prisma |
| `0123862` | ESLint + Prettier + Husky + lint-staged                                                                          |
| `2acd1b9` | Whole codebase formatted with Prettier                                                                           |

### Phase 2 — Mobile (in progress)

| Commit                | What                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `325008a`             | **Step 1:** Expo app `apps/mobile` (SDK 58, expo-router, blank template), uses `@expense/shared`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `9193e00`             | **Step 2:** `packages/api-client` (axios, single-flight token refresh, `NO_REFRESH` list, offline ≠ logout, `TokenStorage` injected), `GET /api/health`, mobile `src/lib/api.ts` (SecureStore; base URL = Mac LAN IP from `Constants.expoConfig.hostUri`, port 5000, or `EXPO_PUBLIC_API_URL`). The current `index.tsx` is a **temporary** "Check API" screen                                                                                                                                                                                                                                                                                                               |
| `f71c850`             | **Step 3:** Auth. Zustand `auth-store` (`loading/signedIn/signedOut`), `session.ts` (`restoreSession`: tokens present but `/me` fails offline → stay signed in with `user: null`), `onSessionExpired` → `signOut()`. Root `_layout`: splash held until status is known, `Stack.Protected` guards with `redirectTo="/login"`. `(auth)/login`, `(auth)/register` (react-hook-form + `zodResolver(shared schema)`, `<Link replace>` between them). `api-client` `toApiError()` → `{ status (null = offline), message, fieldErrors }`; mobile `applyApiErrors()` puts 400 field errors under inputs, everything else in `errors.root`. Temporary `(app)/index` home with logout |
| `a8013f5` → `5d165e9` | **Step 4:** React Query. `src/lib/query-client.ts` (staleTime 30s, no retry on 4xx, max 2 retries offline/5xx, mutations never retry, `focusManager` on `AppState`); `queryClient.clear()` inside `signOut`. api-client: response types in `types.ts` (`Money`/`IsoDate` = string; checked against the Prisma return types), modules `accounts`, `categories`, `transactions` (`TxFilter` + `PageParams`, empty `q` stripped), `budgets` (`list` requires month+year), `reports`; `qk` query keys in `query-keys.ts` (`.all` prefixes for invalidation). Mobile `src/lib/queries.ts` (`useAccounts`, `useCategories`, 5 min staleTime); temporary home lists accounts       |
| `4092560`             | **Step 5:** Home screen. `@expense/shared`: `formatMoney` (string-only, Indian grouping, no `Number()`/`Intl`), `formatShortDate`, `formatMonth`, `currentMonth`. Mobile: `src/theme.ts` colors; `src/components/` `BalanceCard`, `TransactionRow` (reusable for Step 7), `BudgetBar` (green < 80% ≤ amber < 100% ≤ red); `queries.ts` adds `useSummary`, `useBudgets`. `(app)/index`: ScrollView + pull-to-refresh (own `refreshing` flag), spinner on first load, error + retry only when there is no data (failed background refetch keeps old data + a hint). Category avatar = first letter on category color (icons later)                                            |
| `a9be21d`             | **Step 6.1:** `components/FormInput.tsx` (generic `FormInput<T>`: Controller + TextInput + `fieldState.error`; `name` is type-checked against the form) and `components/Button.tsx` (`loading` → spinner + blocks taps). Login/register use them                                                                                                                                                                                                                                                                                                                                                                                                                            |

---

## 8. What's NEXT — Phase 2 (Mobile MVP), step by step

Do these **in order, one per session-step**.

### Step 3 — Auth screens + session ✅

Done (see the Phase 2 table in §7). Open follow-up: login and register repeat the same input/`Controller` code; extract a `FormInput` component when the next form (add expense) arrives.

### Step 4 — React Query + endpoints in api-client ✅

Done (see the Phase 2 table in §7). Invalidate after a write with the `.all` keys, e.g. `qk.transactions.all`, `qk.accounts`, `qk.reports.all`, `qk.budgets.all`. Known API quirk: `/reports/category-breakdown` types `category` as required, the server uses `find()` (FK makes it always present).

### Step 5 — Home screen ✅

Done (see the Phase 2 table in §7). Follow-ups: category icons (the seeded `icon` values are lucide names), logout moves to a Settings screen.

### Step 6 — Add expense (core UX: amount-first, 3 taps) ⬅️ NEXT

FAB → numpad amount → category grid → account (defaults to last used) → Save. Use a mutation with an **optimistic update**, then invalidate `qk.transactions.all`, `qk.accounts`, `qk.reports.all`, `qk.budgets.all`.

Sub-items:

1. `FormInput` + `Button` components ✅ (`a9be21d`)
2. **Modern UI + dark/light theme** ⬅️ NEXT (designed and verified in the scratchpad on 2026-12-21, **not applied yet**; the user wanted to review it in the next session). Details below.
3. Add-expense screen (`(app)/add.tsx`, `presentation: 'modal'`) + FAB on Home
4. Amount numpad
5. Category grid + account picker
6. `useMutation` + optimistic update + invalidate

#### 6.2 Theme plan (the user's rule from now on: every screen modern + light/dark, only theme tokens)

- **`src/theme/tokens.ts`**: `palettes.light` / `palettes.dark` with the same keys: `background, surface, surfaceMuted, text, textMuted, border, primary, onPrimary, onPrimaryMuted, onPrimarySoft, income, expense, warning`. Plus `spacing` (4/8/12/16/24/32), `radius` (10/14/20/28/pill), `type` (largeTitle 32, title 22, headline 17, body 15, label 14, caption 13, `amount` = tabular-nums), `shadows` (light: soft `boxShadow`; dark: none, use borders).
  - Light: bg `#F5F6FA`, surface `#FFFFFF`, primary `#4F46E5`, income `#15803D`, expense `#DC2626`, warning `#B45309` (the darker shades pass 4.5:1 on white; `#16A34A`/`#E5484D`/`#F59E0B` did not).
  - Dark: bg `#0B0C10`, surface `#16181D`, surfaceMuted `#1F2229`, primary `#6366F1`, income `#3FCF74`, expense `#FF6B6E`, warning `#FBBF24`.
- **`src/theme/index.ts`**: `useTheme()` (from `useColorScheme()` of react-native), `makeStyles((t) => ({...}))` → a `useStyles()` hook (`useMemo` per scheme), `withAlpha(hex, a)`, `navigationThemes` (expo-router `DarkTheme`/`DefaultTheme` with our colors). Replaces the old `src/theme.ts` (delete it).
- **`src/theme/icons.ts`**: `expo-symbols` names per platform `{ ios: SF Symbol, android/web: Material Symbol }` via `sym(ios, android)`; app `icons` (add, close, income, expense, wallet, budget, receipt, logout) and `categoryIcon(lucideName)` mapping the seeded category icons (utensils → fork.knife / restaurant, …).
- **Components**: `Icon` (SymbolView), `Card`, `CategoryIcon` (symbol on a tinted rounded square, letter fallback), `AuthLayout` (logo, large title, KeyboardAvoidingView + ScrollView, safe area), restyled `Button` (variants primary/secondary, press scale), `FormInput` (label, filled input, focus border), `BalanceCard` (primary hero card + income/spent chips + saved/overspent note), `TransactionRow`, `BudgetBar` (percent + bar + "of"/"left").
- **Root `_layout`**: `ThemeProvider value={navigationThemes[...]}` (from `expo-router`), `<StatusBar style="auto" />` (expo-status-bar), `SystemUI.setBackgroundColorAsync(t.colors.background)` (no white flash in dark mode). `(app)/_layout`: Home `headerShown: false`.
- **Home**: greeting + name + avatar (tap → logout confirm `Alert`, temporary), hero card, Budgets card, Recent transactions card with dividers, empty states with icons, themed RefreshControl.
- Verified: typecheck, lint, Android + iOS `expo export`, WCAG contrast of the palettes. **Not yet checked on a real phone** (check keyboard behaviour of `AuthLayout` on Android, and both schemes).
- Size: ~17 files (~900 lines). Ask the user whether to apply it directly or paste in parts.

### Step 7 — Transaction list

`useInfiniteQuery` with `getNextPageParam: (last) => last.nextCursor`, FlashList, filters (type/account/category/date range/q), edit/delete.

### Step 8 — Accounts, categories, budgets screens

Budgets with progress bars (spent vs amount).

### Step 9 — Onboarding

Add a bank account after signup (later with `last4` for SMS mapping).

### Step 10 — Offline-first (switch to a **development build** here)

`persistQueryClient` + **MMKV**, paused mutations resume via `onlineManager` + NetInfo. MMKV is native, so Expo Go is no longer enough: use `npx expo run:android` (Android SDK + Java 17 are installed) or EAS. On iPhone, a dev build needs Apple signing.

**Then:** ship Phase 2 to Play Store **internal testing** before starting SMS.

---

## 9. What's LEFT — deferred backend items (do when relevant)

| #   | Item                                                    | How / when                                                                                                                                                  |
| --- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3   | `PENDING` transactions must not touch balance           | With Phase 4 (SMS). Add `status` enum; `balanceChanges` applies only to CONFIRMED                                                                           |
| 4   | Timezone                                                | Store UTC; client sends `from/to` as full ISO with offset (lists already do). Reports/budgets still use server-local month boundaries → accept a `tz` param |
| 6   | helmet, CORS whitelist, express-rate-limit on `/auth/*` | Before the first deploy (Phase 6), or when the web app arrives (CORS)                                                                                       |
| 11  | Reports via SQL                                         | `monthly-trend` runs 12 queries; use one `groupBy`/raw SQL with `date_trunc('month', date)`. Only `reportService.sumByType` needs to change                 |
| 12  | pino logs + vitest/supertest tests                      | Start with a unit test of the pure `balanceChanges()`, then auth + transfer flows                                                                           |
| —   | Budgets N+1                                             | `listBudgets` runs one aggregate per budget → one groupBy                                                                                                   |
| —   | `RefreshToken` cleanup                                  | Cron (Phase 5) to delete expired/revoked rows                                                                                                               |
| —   | Web refresh token                                       | Store it in an httpOnly cookie for web (Phase 3)                                                                                                            |

---

## 10. Later phases (from the original roadmap)

### Phase 3 — Web dashboard (~1.5 weeks)

Vite + React Router + React Query + Zustand, TanStack Table (transactions), Recharts (reports), Tailwind + shadcn/ui. Login, summary cards, category pie, monthly trend, transaction table with filters, budget status, CSV export. ⚠️ `shared`/`api-client` currently build **CJS only**; Vite may need an ESM build (dual build) at that point. Needs a CORS whitelist on the API.

### Phase 4 — SMS auto-detect, Android only (~3 weeks)

- **Constraints:** iOS cannot read SMS (offer manual entry / "paste SMS" / iOS Shortcuts instead). Google Play restricts READ_SMS/RECEIVE_SMS and needs a Permissions Declaration Form ("SMS-based money management" exception) with in-app disclosure and a privacy policy; review takes 1–2 weeks. Fallback: NotificationListenerService. Long term: Account Aggregator (Setu, Finvu).
- **Schema additions:**
  ```prisma
  enum TxStatus { CONFIRMED PENDING REJECTED }
  model Transaction {
    status      TxStatus @default(CONFIRMED)
    externalRef String?              // UPI/bank ref from SMS
    dedupeHash  String?              // hash(sender+amount+ref+timestamp)
    @@unique([userId, dedupeHash])
    @@index([userId, status])
  }
  model Account { last4 String? }    // map "XX1234" to an account
  model MerchantRule {
    id Int @id @default(autoincrement())
    userId Int
    pattern String                   // normalized, e.g. "swiggy"
    categoryId Int
    accountId Int?
    @@unique([userId, pattern])
  }
  ```
  (`TransactionSource` already has `manual, upi, sms, ocr, import_csv`.)
- **Endpoints:** `POST /transactions/sms-batch` (server dedupes), `GET /transactions?status=PENDING`, `POST /transactions/:id/confirm` (`{categoryId?, accountId?}` → applies balance + saves a MerchantRule), `POST /transactions/:id/reject`, `GET/POST/DELETE /merchant-rules`, `GET /budgets/status?month&year`, `POST /devices` (FCM token).
- **Architecture:** BroadcastReceiver → Headless JS task (works when the app is killed); first sync reads the last 90 days of inbox (bank senders only) → on-device parser (in `packages/shared`) → local queue (MMKV) → `sms-batch` → server dedupe + MerchantRule → PENDING → push "Review ₹250 at Swiggy". Send **only parsed fields, never the raw SMS**. Duplicate guard: a manual tx with the same amount within ±10 min. Card bill payments / own-account moves → suggest `transfer`.
- **Starter parser** (unit-test it with 50+ real SMS):
  ```ts
  const BANK_SENDER = /^[A-Z]{2}-[A-Z0-9]{5,6}(-[A-Z])?$/
  const SKIP = /\b(otp|one time password|verification code|offer|cashback upto)\b/i
  const DEBIT = /\b(debited|spent|paid|sent|withdrawn|purchase|dr\.?)\b/i
  const CREDIT = /\b(credited|received|deposited|cr\.?)\b/i
  const AMOUNT = /(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)/i
  const LAST4 = /(?:a\/c|acct|account|card)[^\d]{0,12}(\d{4})\b/i
  const MERCHANT =
    /\b(?:at|to|towards|vpa|info)[:\s]+([A-Za-z0-9@.&\- ]{3,40}?)(?=\s+(?:on|ref|avl|upi)\b|[.,]|$)/i
  const REF = /\b(?:ref(?:\s*no)?|utr|txn\s*id)[:.\s#]*([A-Za-z0-9]{6,})/i

  export function parseBankSms(sender: string, body: string, ts: number) {
    if (!BANK_SENDER.test(sender) || SKIP.test(body)) return null
    const amt = body.match(AMOUNT)
    const type = DEBIT.test(body) ? 'expense' : CREDIT.test(body) ? 'income' : null
    if (!amt || !type) return null
    return {
      type,
      amount: Number(amt[1].replace(/,/g, '')), // NOTE: keep it as a string for Decimal
      last4: body.match(LAST4)?.[1] ?? null,
      merchant: body.match(MERCHANT)?.[1]?.trim() ?? null,
      externalRef: body.match(REF)?.[1] ?? null,
      date: new Date(ts).toISOString(),
      sender
    }
  }
  ```
- Libraries: `react-native-android-sms-listener` + `react-native-get-sms-android`, or a small custom Kotlin module (better long term) via a config plugin + dev build.

### Phase 5 — Smart features (~2 weeks)

FCM budget alerts at 80% / 100%, recurring transactions (node-cron), search, calendar view, tags, notification-listener fallback, RefreshToken cleanup cron.

### Phase 6 — Release (~1 week)

Privacy policy, Play SMS declaration, Sentry, GitHub Actions CI (lint, typecheck, test, build), deploy the API (Railway/Render + managed Postgres; `/api/health` is ready for health checks), EAS build → internal testing → production. Add helmet / rate-limit / CORS (item 6) before deploy.

---

## 11. Definition of done (every feature)

- Zod schema lives in `@expense/shared` and is used by both the API and the forms
- Service-level test for any logic that changes balance
- Every mutation invalidates the right query keys
- Loading, empty and error states in the UI
- Works offline on mobile (adds get queued), from Step 10 onwards

---

## 12. Gotchas we already hit (don't repeat them)

- **Express 5:** `req.query` is read-only, and a missing JSON body gives `req.body === undefined`. Zod `parse(undefined)` → clean 400.
- **Decimal:** `a + b` on Decimals concatenates strings → use `.plus()`. Use `??` not `||` for `_sum` fallbacks. `tsc` does NOT catch `parseFloat` passed into Decimal fields.
- **Prisma `$transaction`:** use `tx.` for every query inside it, otherwise the query escapes the transaction.
- **Zod 4:** `.pick()` is not allowed on a refined schema → build a plain object first, then refine.
- **Refresh tokens:** parallel refreshes with the same token trigger reuse detection → the client must single-flight (done in api-client).
- **Turbo strict env mode:** env vars not declared in turbo.json don't reach tasks (`PORT=5001 pnpm dev` is ignored).
- **pnpm 12:** install scripts are blocked unless listed in `allowBuilds`; very new packages are auto-added to `minimumReleaseAgeExclude` (commit that file).
- **TS 6 `.d.ts` portability (TS2883):** give exported library functions explicit return types (see `Api` in api-client).
- **zod is a peerDependency** of shared/api-client → one zod copy → `instanceof ZodError` works.
- **Expo Router:** only screens/layouts in `src/app/`. A helper file there becomes a route (`src/lib/` is for helpers).
- **Phone networking:** `localhost` on the phone = the phone itself. Phone and Mac must be on the same WiFi; allow the macOS "incoming connections" and iOS "local network" popups.
- **VS Code:** tabs left open on old paths re-create deleted folders when saved (it happened with `backend/`). Unsaved tabs (● dot) are not on disk: save all (`Cmd+Option+S`) before saying "done". Enable `"files.insertFinalNewline": true` (Prettier flags missing final newlines).
- **`Stack.Protected` without `redirectTo`:** it falls back to the first unguarded sibling, e.g. `/(auth)`. That group has no `index` → "Unmatched route". Always set `redirectTo` (we use `/login`).
- **Typed routes:** `.expo/types/router.d.ts` only regenerates while Expo is running. A new screen's `href` fails typecheck until `pnpm mobile` has seen the file.
- **RN + react-hook-form:** `onPress={handleSubmit(...)}` is a TS error (web event type ≠ RN press event). Use `onPress={() => void onSubmit()}`.
- **Workspace packages are imported from `dist/`:** after changing `packages/*`, `pnpm dev` (tsc watch) must be running, or run `pnpm --filter @expense/api-client build`; otherwise the app sees "has no exported member".
- **Testing a single TS file quickly:** Node 25 runs `.mts` directly (type stripping); ts-node clashes with Expo's tsconfig.
- **JSON files:** no trailing comma after the last item (it broke `pnpm install` once).
- **Git:** check `git status` before committing; never commit `.env`. `.env.example` has placeholders only.
- **API says "Internal server error" on every DB call:** Postgres is probably down. After a Mac crash a stale `postmaster.pid` blocks the start (`brew services list` shows `postgresql@15 error`; the log says "lock file postmaster.pid already exists"). If no postgres process is running: `rm /usr/local/var/postgresql@15/postmaster.pid && brew services restart postgresql@15`.
- **Never run `tsc` on a single file inside `src/`** (e.g. `tsc money.ts`): it ignores tsconfig and writes `.js`/`.d.ts` next to the source, which then breaks lint. Also don't add other packages' files to a tsconfig `include` (TS6059 `rootDir`). For "has no exported member" in VS Code: build the package, then "TypeScript: Restart TS Server".
- **RN 0.88 types:** `StyleSheet.NamedStyles` no longer exists; type style objects as `Record<string, ViewStyle | TextStyle | ImageStyle>`.
- **Expo SDK 58:** `expo-symbols` works on Android too (Material Symbols) when `name={{ ios, android }}` is given; a plain string = iOS only. `@expo/vector-icons` is going to be deprecated, so don't add it. Theme imports (`ThemeProvider`, `DarkTheme`, `DefaultTheme`) come from `expo-router`. `expo-router` also exports a `useTheme` (navigation): import ours from `@/theme`.

---

## 13. Housekeeping TODO

- [ ] Delete the stale root `expense-tracker-roadmap.md` (an old copy of the assistant's memory saying "Phase 0 not started"; this file replaces it): `git rm expense-tracker-roadmap.md`
- [ ] Delete the accidental empty root file `pnpm`: `git rm pnpm`
- [ ] Optional: push to a **private GitHub repo** (git identity: Divesh / diveshnailwal@gmail.com, personal account, not the work one)
- [ ] Optional: switch to Node 24 LTS (Node 25 is not an LTS release)
