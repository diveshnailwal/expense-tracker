# Expense Tracker — Project Plan & Status

> **Read this first in every new chat.** It is the single source of truth for what is built, how it is built, what is left, and how we work.
> Last updated: 2027-01-01 · Phase 2 Steps 1–10.4 done (last commit `2738e15`, not pushed yet: mobile only, so no Neon migration needed) · **Next: Step 10.5 release APK with EAS Build's free plan** (no Play Store: decided 2027-01-01, no budget for the $25 account → APK only, free tools only; needs just a free Expo account) · Phone tests of 10.2–10.4 wait for the first APK · What's left overall: see "Roadmap left" at the end of §8 · Goal: the **full roadmap**, faster ("mix" mode, see §2)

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
2. **Mix mode (since 2026-12-26, to finish the full roadmap faster).** Routine code (screens like existing ones, wiring, styles, docs): Claude writes it directly into the files after verifying it in the scratchpad, then summarises. Parts that teach a **new concept** (dev builds, signing, offline sync, new native libraries): the user types them, with Claude's code in chat + exact file/location. Say upfront which part is which. (Before this: the user pasted everything; "khud kar do" let Claude write one step.)
3. **Replies in Hinglish, short and to the point.** No beginner basics, no quizzes.
4. After each step, explain briefly: **what changed → why → which pattern/concept → gotchas**.
5. **Verify before giving code.** Copy the repo to the scratchpad (`git archive HEAD | tar -x -C <scratch>`, plus copy `apps/api/.env`). Build and test there:
   - Use a throwaway DB `expense_tracker_scratch_test` (create it, `prisma migrate deploy`, drop it afterwards).
   - Run the scratch API on port **5001** (`DATABASE_URL=... PORT=5001 npx ts-node --transpile-only src/index.ts` from `apps/api`; do not use turbo, because turbo strips env vars).
   - **Never write to the user's real DB** (local or the live Neon DB). Read-only `psql` checks are fine.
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
│           │   └── (app)/        signed-in: Stack = (tabs) + modals (add, transaction/[id]); (tabs)/ = index (Home), transactions, budgets, accounts
│           ├── theme/        tokens.ts (palettes, spacing, radius, type, shadows), index.ts (useTheme, makeStyles,
│           │                 withAlpha, navigationThemes), icons.ts (iOS + Android symbol names, categoryIcon)
│           ├── components/   Icon, Card, CategoryIcon, Button, FormInput, AuthScreen, BalanceCard, BudgetBar, TransactionRow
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

| Method         | Path                          | Notes                                                                                                                                                                                                                        |
| -------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET            | `/health`                     | `{ status: 'ok' }`                                                                                                                                                                                                           |
| POST           | `/auth/register`              | `{ name, email, password(6–72) }` → `{ message, accessToken, refreshToken, user }`. Seeds 12 categories + a Cash account in one DB transaction                                                                               |
| POST           | `/auth/login`                 | `{ email, password }` → same shape as register                                                                                                                                                                               |
| POST           | `/auth/refresh`               | `{ refreshToken }` → `{ accessToken, refreshToken }` (rotation; a reused token revokes ALL of that user's tokens)                                                                                                            |
| POST           | `/auth/logout`                | `{ refreshToken }` → revokes it (idempotent)                                                                                                                                                                                 |
| GET            | `/auth/me`                    | `{ id, name, email }`                                                                                                                                                                                                        |
| GET/POST       | `/accounts`                   | create: `{ name, type: cash\|bank\|credit_card\|wallet, balance?, icon?, color? }`                                                                                                                                           |
| PUT/DELETE     | `/accounts/:id`               | update: name/icon/color only. Delete = archive (soft)                                                                                                                                                                        |
| GET/POST       | `/categories`                 | GET `?type=income\|expense` returns the user's + system (userId null) categories                                                                                                                                             |
| PUT / DELETE   | `/categories/:id`             | PUT `{ name?, icon?, color? }` (not type). DELETE: 409 "Used by N transactions and M budgets…" while in use                                                                                                                  |
| GET/POST       | `/transactions`               | create: `{ accountId, categoryId, type, amount, toAccountId? (transfer), note?, merchant?, date?, source?, clientId? }`. `clientId` (uuid) = idempotency key: the same one again returns the first row (201), never a second |
| GET            | `/transactions`               | `?type&accountId&categoryId&from&to&q&cursor&limit(1–100, default 20)` → `{ items, nextCursor }` (keyset, newest first; `accountId` also matches incoming transfers; `to` is exclusive)                                      |
| GET/PUT/DELETE | `/transactions/:id`           | update: amount/note/merchant/categoryId/date. Balance is reversed and re-applied in one DB transaction                                                                                                                       |
| GET/POST       | `/budgets`                    | GET `?month&year` → each budget plus `spent`, `remaining`                                                                                                                                                                    |
| PUT / DELETE   | `/budgets/:id`                | PUT `{ amount }`; DELETE removes it                                                                                                                                                                                          |
| GET            | `/reports/summary`            | totalBalance, accounts, currentMonth { income, expense, savings }, recentTransactions(5)                                                                                                                                     |
| GET            | `/reports/category-breakdown` | `?month&year`                                                                                                                                                                                                                |
| GET            | `/reports/monthly-trend`      | last 6 months                                                                                                                                                                                                                |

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
| `b71e295`             | **Step 6.2 part 1:** `src/theme/` folder replaces `src/theme.ts` (`tokens.ts`, `index.ts`, `icons.ts`, see §8 6.2). Components `Icon`, `Card`, `CategoryIcon`, `AuthScreen`; `Button` (variants, press scale, a11y state) and `FormInput` (label, focus border, `ref` so RHF focuses the first invalid field) restyled; login/register use `AuthScreen`                                                                                                                                                                                                                                                                                                                     |
| _(next commit)_       | **Step 6.2 part 2:** root `_layout` (`ThemeProvider`, `StatusBar style="auto"`, `SystemUI.setBackgroundColorAsync` in an effect), Home header hidden. `TransactionRow` (CategoryIcon, only income colored), `BudgetBar` (percent, 0-budget guard), `BalanceCard` (primary hero card + Income/Spent chips + saved/overspent note), Home (greeting + avatar → logout confirm, sections in Cards with dividers, empty states). Legacy `colors` export removed                                                                                                                                                                                                                  |

---

## 8. What's NEXT — Phase 2 (Mobile MVP), step by step

Do these **in order, one per session-step**.

### Step 3 — Auth screens + session ✅

Done (see the Phase 2 table in §7). Open follow-up: login and register repeat the same input/`Controller` code; extract a `FormInput` component when the next form (add expense) arrives.

### Step 4 — React Query + endpoints in api-client ✅

Done (see the Phase 2 table in §7). Invalidate after a write with the `.all` keys, e.g. `qk.transactions.all`, `qk.accounts`, `qk.reports.all`, `qk.budgets.all`. Known API quirk: `/reports/category-breakdown` types `category` as required, the server uses `find()` (FK makes it always present).

### Step 5 — Home screen ✅

Done (see the Phase 2 table in §7). Follow-ups: category icons (the seeded `icon` values are lucide names), logout moves to a Settings screen.

### Step 6 — Add expense (core UX: amount-first, 3 taps) ✅

FAB → numpad amount → category grid → account (defaults to last used) → Save. Use a mutation with an **optimistic update**, then invalidate `qk.transactions.all`, `qk.accounts`, `qk.reports.all`, `qk.budgets.all`.

Sub-items:

1. `FormInput` + `Button` components ✅ (`a9be21d`)
2. Modern UI + dark/light theme ✅ (`b71e295` + next commit). What was built is below.
3. Add-expense screen + FAB ✅ (next commit): `(app)/add.tsx` registered with `presentation: 'modal'` (title "Add expense", native header; close button via `<Stack.Screen options={{ headerRight }}>` inside the screen → `router.dismiss()`), placeholder "₹0" (`type.display`) + disabled Save. `components/Fab.tsx` (`FAB_SIZE`, absolute bottom-right, `bottom = insets.bottom + spacing.lg`, `shadows.fab`); Home pushes `/add` and pads its list by `FAB_SIZE`
4. Amount numpad ✅ (next commit): `lib/amount-input.ts` (pure, string-only: `pressKey(value, key)` — no leading zeros, one point, max 2 decimals, max 9 integer digits; `isPositiveAmount`, `toAmount` strips a trailing ".", `formatAmountInput` = formatMoney grouping + decimals as typed). `components/Numpad.tsx` (3×4 keys, ⌫ long-press clears, a11y labels). Add screen shows the live amount (muted while zero); Save stays disabled until 6.6
5. Category + account pickers ✅ (next commit): `components/CategoryPicker.tsx` (one horizontal row of tiles instead of a full grid, so the numpad fits on the same screen; `useCategories({ type: 'expense' })`) and `components/AccountPicker.tsx` (pills). Default account is derived, not stored: the account of the latest expense in the cached summary, else the first account; a manual pick (`pickedAccountId`) wins. Inline loading / tap-to-retry per row. Numpad keys 56 high so it fits small phones
6. Save ✅ (next commit): `lib/mutations.ts` `useCreateExpense()` takes `{ amount, account, category }` (whole objects for the optimistic row). `onMutate`: cancel the summary query, prepend a fake row (negative id) to `qk.reports.summary` `recentTransactions`, return the old summary. `onError`: put it back + `Alert` ("₹X for Food. <reason>"). `onSettled`: invalidate transactions, accounts, reports, budgets (balance/totals/budgets are NOT faked, the server computes them). All callbacks are on `useMutation`, not `mutate()`, because the screen closes right after `mutate()`. Save enabled when amount > 0 + category + account; sends `toAmount(amount)`, no date (server uses now). Tested against the scratch API: response has account + category, summary/balance/month totals update, "12." without `toAmount` gets a 400

#### 6.2 Theme (as built; the user's rule: every screen modern + light/dark, only theme tokens)

- **`src/theme/tokens.ts`**: `palettes.light` / `palettes.dark` with the same keys (`dark: Palette` enforces it): `background, surface, surfaceMuted, text, textMuted, border, primary, primaryText, onPrimary, onPrimarySoft, income, expense, warning`. Plus `spacing` xs–xxl (4/8/12/16/24/32), `radius` sm–xl + pill (10/14/20/28/999), `type` (largeTitle 32, title 22, headline 17, body 15, label 14, caption 13, `amount` = tabular-nums; `satisfies Record<string, TextStyle>`), `shadows.card` (light: soft `boxShadow`; dark: border).
  - Light: bg `#F5F6FA`, surface `#FFFFFF`, surfaceMuted `#EEF0F5`, textMuted `#5E6B80`, primary = primaryText `#4F46E5`, income `#15803D`, expense `#DC2626`, warning `#B45309`.
  - Dark: bg `#0B0C10`, surface `#16181D`, surfaceMuted `#1F2229`, textMuted `#94A3B8`, primary `#5B5FEF` (fills, white text 4.85), primaryText `#818CF8` (text/links on dark, 5.95), income `#3FCF74`, expense `#FF6B6E`, warning `#FBBF24`.
  - `onPrimarySoft` = `rgba(0,0,0,0.2)` (chips on a primary card). There is no "muted white" token: it failed contrast on indigo.
- **`src/theme/index.ts`**: `useTheme()` (react-native `useColorScheme()`, themes prebuilt once → same object every render), `makeStyles((t) => ({...}))` → `useStyles()` hook (`StyleSheet.create` cached per scheme), `withAlpha('#RRGGBB', a)` (throws on other formats), `navigationThemes` (`primary` = primaryText).
- **`src/theme/icons.ts`**: `sym(ios, android)` → `{ ios, android, web }` (names type-checked from `SymbolViewProps`); `icons` (add, close, income, expense, wallet, budget, receipt, logout); `categoryIcon(name)` maps the 12 seeded lucide names, unknown → `null` → letter fallback.
- **Components**: `Icon` (SymbolView, default color = text), `Card` (`padded`, `style`), `CategoryIcon` (tinted rounded square; DB color validated with a hex regex), `AuthScreen` (named so to not clash with `(auth)/_layout`'s `AuthLayout`; logo, title, `switchTo` link, SafeAreaView + KeyboardAvoidingView `behavior="padding"` on both platforms + ScrollView `keyboardShouldPersistTaps="handled"`), `Button`, `FormInput`, `BalanceCard`, `TransactionRow`, `BudgetBar`.
- **Root `_layout`** and **Home** as in the §7 table.
- Verified: typecheck, lint, Android + iOS `expo export`, contrast of every text/background pair used. **Not yet checked on a real phone**: both schemes, Android keyboard on login/register, logout confirm, pull-to-refresh.

### Step 7 — Transaction list ✅

`useInfiniteQuery` with `getNextPageParam: (last) => last.nextCursor`, FlashList, filters (type/account/category/date range/q), edit/delete.

Sub-items:

1. List + infinite scroll ✅ (next commit). `@shopify/flash-list` ~2.3 (v2, works in Expo Go). `useTransactions(filter)` in `queries.ts` (`initialPageParam: null`, `nextCursor: null` → `hasNextPage` false). `(app)/transactions.tsx`: FlashList, `loadMore` guarded (hasNextPage / isFetchingNextPage / isFetchNextPageError), footer spinner or "tap to retry", own `refreshing` flag, stale hint on `isRefetchError`. Home "Recent transactions" has a "See all" `Link` (`Section` got an `action` prop). `EmptyState` moved to `components/`
2. Day headers ✅ (next commit). `@expense/shared` `dayKey(iso)` (local day "2026-12-21") + `formatDayHeading(iso, now)` (Today / Yesterday / "Mon, 21 Dec" / "21 Dec 2025"). `lib/group-by-day.ts` turns the flat list into heading + row items (`first`/`last` per day) and `headerIndices` for `stickyHeaderIndices`. Each row draws its slice of the day card (top corners on first, bottom on last, divider above all but first). `getItemType` = `kind`. `TransactionRow` got `showDate` (list hides it). Side padding on items, not `contentContainerStyle` (sticky header is drawn outside it)
3. Filters ✅ (next commit). Fixed search box + type chips (All / Expenses / Income / Transfers) above the list. `lib/use-debounced-value.ts` (300 ms) → `q`. `useTransactions` uses `placeholderData: keepPreviousData` (old list stays, dimmed, while a new filter loads; `loadMore` skips while `isPlaceholderData`). Only the list area switches loading/error/list, so the search box (and keyboard) stays. New `components/Chip.tsx` (AccountPicker uses it) and `components/SearchField.tsx`. **API:** `q` also matches the category name (quick-added expenses have no note/merchant). Account / category / date-range filters: later, with a filter sheet
   - Bug fix: iOS 26 draws a see-through glass header by default and screens start behind it. `(app)/_layout` `screenOptions`: `headerStyle.backgroundColor = background` + `headerShadowVisible: false` → solid header, same color as the screen
4. Edit ✅ (next commit). Rows on the list and Home are `Pressable` → `router.push({ pathname: '/transaction/[id]', params: { id } })` (Home skips the optimistic row, id < 0). `(app)/transaction/[id].tsx` is a modal: Cancel / Save (`components/HeaderButton.tsx`) in the header so Save stays visible above the keyboard; read-only summary (type, account or `A → B`, date); RHF + zod form for amount / merchant / note + `CategoryPicker` (hidden for transfers); Save disabled until something changed. `useTransaction(id)` (`enabled` only for a valid id; `placeholderData` = the row from any cached list via new `qk.transactions.lists`, so it opens instantly). `useUpdateTransaction` is **not** optimistic: `mutateAsync`, close on success, API errors go on the form (nothing typed is lost); `refetchMoneyData()` shared with create. **Shared:** `updateTransactionSchema` note/merchant accept `null` (= clear). Editing the date: later (needs a date picker)
5. Delete ✅ (next commit). "Delete transaction" (`Button` variant `danger`: red text on `surface`, a red tint fails light contrast at 3.8) at the end of the edit screen → `Alert` confirm → `useDeleteTransaction().mutate(tx)` + close. **Optimistic:** `cancelQueries`, snapshot every cached list (`getQueriesData(qk.transactions.lists)`) + summary, remove the row from all of them with `setQueriesData`; `onError` puts every snapshot back + alert; `onSuccess` `removeQueries` the detail; `onSettled` `refetchMoneyData`. `txLabel(tx)` names a transaction in alerts
   - Bug fix: Android left-aligns header titles; `screenOptions.headerTitleAlign: 'center'`

FlashList v2 gotchas: no `estimatedItemSize`; `contentContainerStyle` takes only padding + backgroundColor; no `key` inside `renderItem`; rows are recycled, so `useState` inside a row leaks to the next item (use `useRecyclingState`). `refetch()` on an infinite query refetches every loaded page, one after another.

### Step 8 — Accounts, categories, budgets screens ✅

Budgets with progress bars (spent vs amount).

Sub-items:

1. Bottom tabs ✅ (next commit). `(app)/_layout` Stack = `(tabs)` (header hidden) + the modals, so modals cover the tab bar. `(app)/(tabs)/_layout` uses **JS tabs** (`import { Tabs } from 'expo-router/js-tabs'`; the old `Tabs` export from `expo-router` is deprecated in SDK 58): Home / Transactions / Budgets / Accounts, theme colors, same header look as the Stack. Native tabs (`expo-router/native-tabs`) were skipped: iOS 26 glass bar draws over content and its height can't be measured (FAB + lists would need guesswork). Home and Transactions moved into `(tabs)/` (URLs unchanged: groups aren't in the path). Read-only `budgets.tsx` (this month, `BudgetBar` list, same cache as Home) and `accounts.tsx` (total from `summary.totalBalance` + `AccountRow` list, negative balance in red). New `components/StatusViews.tsx` (`LoadingView`, `ErrorView`), `components/AccountRow.tsx`, `accountIcons` + `icons.home`. `Fab` no longer adds the safe-area inset (the tab bar handles it); Transactions list bottom padding likewise. ESLint ignores `**/.expo/**`
2. Accounts ✅ (next commit). `(app)/account/new.tsx` (modal: type chips that wrap, name, balance; Cancel / Save in the header). Balance input is positive-only (decimal keypad has no minus); for a credit card it is "Amount you owe" and is sent negative. `(app)/account/[id].tsx` (modal: `AccountRow` summary, rename only (API can't change type/balance), "Archive account" danger button + confirm). No GET-one endpoint: the account comes from the cached `useAccounts()` list. Accounts tab: rows open the edit modal, "+" in the header (`HeaderButton` got an `icon` prop) and an "Add account" button. `useCreateAccount` / `useUpdateAccount` / `useArchiveAccount` (forms → `mutateAsync`, `refetchMoneyData`; archive does **not** return the refetch promise, so the modal closes before the list refetch and never flashes "Account not found"). `lib/account-types.ts` holds type labels
3. Budgets ✅ (next commit). **API:** `DELETE /budgets/:id` (real delete, 404 for missing / someone else's; `findOwnedBudget` shared with update); api-client `budgets.remove`. **Shared:** `addMonths({month, year}, delta)`. Budgets tab: `MonthSwitcher` (‹ December 2026 ›, "Back to this month" link), one cache entry per month (this month shared with Home), rows open `budget/[id]`, "+" set from inside the screen with `<Tabs.Screen options>` (it needs the chosen month) + an "Add budget" button. `budget/new.tsx` (month comes in the URL as `?month&year`, parsed with `lib/period.ts` `parsePeriod` = `monthYearQuerySchema.required().safeParse`; expense categories only, minus those that already have a budget that month (API 409s otherwise); monthly limit). `budget/[id].tsx` (budget from the cached month list; `BudgetBar` summary, change the limit, "Delete budget" + confirm). Category can't change (API): delete + create. `useCreateBudget` / `useUpdateBudget` / `useDeleteBudget` invalidate `qk.budgets.all` (delete doesn't wait, like archive)
4. Categories: list + add ✅ (next commit). Home avatar now opens `(app)/settings.tsx` (profile card, "Categories" row, "Log out" danger button + confirm; logout moved off Home). `(app)/categories.tsx` (pushed screen: Expense / Income chips, list in a Card, "+" + "Add category"; same `useCategories({ type })` keys as the pickers). `(app)/category/new.tsx` (modal: live `CategoryIcon` preview, type chips (`?type=` from the list, parsed with `categoryQuerySchema`), name (duplicate name checked on the phone, the API allows duplicates), `IconGrid`, `ColorSwatches`). `categoryIcons` got 12 more lucide-style keys + `CATEGORY_ICON_NAMES`; `lib/category-style.ts` `CATEGORY_COLORS` (category data colors, not theme). Symbol names are type-checked for both iOS (SF Symbols 7) and Android (Material), so a typo fails `tsc`. `useCreateCategory` invalidates `qk.categories.all`
5. Categories: edit + delete ✅ (next commit). **API:** `PUT /categories/:id` (`updateCategorySchema` = name / icon / color, partial; the type can't change; own categories only → 404). `DELETE` now counts first and answers 409 "Used by 2 transactions and 1 budget. Change or delete those first." (FK P2003 stays as the fallback). Mobile: `components/CategoryForm.tsx` (preview, name with duplicate check, `IconGrid`, `ColorSwatches`, Save in the header; `top` / `footer` slots) used by `category/new.tsx` and the new `category/[id].tsx` (modal from tapping a row; `?type=` hits the list's cache; built-in (`userId` null) → read-only notice; "Delete category" + confirm, the 409 message shown in an alert). icon / color can be null on old categories (nothing selected, preview falls back). `useUpdateCategory` refetches categories + `refetchMoneyData` (names/icons show on rows, Home, budgets); `useDeleteCategory` doesn't wait (no "not found" flash). `CATEGORY_TYPES` in `lib/category-style.ts`

### Step 9 — Onboarding ✅ (next commit)

Add a bank account after signup (later with `last4` for SMS mapping).

- **When it shows:** only right after **register**. `session.ts` `enter(user, isNew)`: register saves a SecureStore flag `onboarding.pending` = user id (`lib/onboarding.ts`), then sets `needsOnboarding` in the auth store **before** `signIn` (so Home never flashes). App killed halfway → `restoreSession` sees the flag for the same user → onboarding again. Another user on the same phone → no onboarding (flag is keyed by user id). Offline restart (`signIn(null)`) → no onboarding. `finishOnboarding()` deletes the flag + sets `needsOnboarding` false; `signOut` resets it
- **Routing:** `(app)/_layout` has two `Stack.Protected` groups: `guard={!needsOnboarding} redirectTo="/onboarding"` around tabs + every modal/pushed screen, and `guard={needsOnboarding} redirectTo="/"` around `onboarding` (`headerShown: false`, `gestureEnabled: false`). `unstable_settings = { anchor: '(tabs)' }` so the fallback is never a modal
- **Screen** `(app)/onboarding.tsx`: "Welcome, {first name}!", "Your accounts" card (the auto-created Cash + whatever was added), "Add an account" card (bank / card / wallet types, no cash) that clears after each add so you can add more, fixed bottom: **Continue** (once something besides Cash exists) or **Skip for now**
- **Shared form:** `lib/account-form.ts` (`accountFormSchema`, `emptyAccountForm`, `toBalance` = credit card owed → negative) + `components/AccountFields.tsx` (type chips with optional `types`, name with a hint per type, balance) used by both `account/new.tsx` and onboarding
- Tests: session logic unit test against the real `session.ts` / `onboarding.ts` / `auth-store.ts` with SecureStore + API stubbed (9 PASS)

### Step 9.5 — Deploy the API ✅

Moved up from Phase 6: the phone only reaches the API on the same WiFi as the Mac, Step 10 (offline) needs real network testing, and Play internal testing needs a public API. The user wants to **learn** this step: Claude does the work but explains each piece (concept, why, what breaks without it, how to check it).

Sub-items:

1. Security middleware ✅ (`f4680ec`). `src/middleware/security.ts`: `helmet()` v9 (safe headers, removes `X-Powered-By`; **needs Node 22+**), `cors({ origin: CORS_ORIGINS list })` (browsers only; the mobile app sends no `Origin`, so it's never blocked; empty = no website allowed), `authLimiter` on `POST /auth/login` + `/auth/register` (express-rate-limit v8: 10 **failed** tries per IP per 15 min, `skipSuccessfulRequests`, 429 `{ message }` + `RateLimit` / `Retry-After` headers; in-memory, resets on restart, one count per server instance). `/auth/refresh` is not limited (a refresh token can't be guessed). `server.ts`: `app.set('trust proxy', TRUST_PROXY || 0)`: 0 locally (a faked `X-Forwarded-For` can't dodge the limit); on the host set it to the number of proxies in front, else every user shares the proxy's IP. New env vars in `.env.example`. Tests: 20 PASS (headers, CORS allow/deny/preflight, limit, fake-IP, trust proxy)
2. Production build ✅ (user typed it, Claude guided). Root scripts `api:build` (`turbo build --filter=@expense/api...` = Prisma generate → `shared` build → API `tsc` to `dist/`), `api:start` (`node dist/index.js`), `api:migrate` (`prisma migrate deploy`: only applies committed migrations, never creates or resets; production never uses `migrate dev`). `src/config/env.ts`: dotenv (`quiet`) + zod schema for `PORT` (default 5000), `DATABASE_URL` (postgres URL), `JWT_SECRET` (min 32), `CORS_ORIGINS` (→ array), `TRUST_PROXY` (int ≥ 0); `safeParse` lists every problem, then `process.exit(1)`: a missing variable stops the deploy instead of a "healthy" server that 500s. No `process.env` outside `env.ts`. `index.ts` graceful shutdown on SIGTERM/SIGINT: `server.close()` → `prisma.$disconnect()` → exit 0, forced exit after 10 s. Root `engines.node >=22` + `.node-version` `26` (Node 26 = Active LTS; helmet 9 and Prisma 7 need 22+). Local Mac is on Node 25 (Homebrew, out of support): move to 26 some time
3. Hosting ✅ (user did it, Claude guided). Live: **https://expense-tracker-n7mt.onrender.com** (health, helmet headers, 401 on a fake login all checked; served through Cloudflare). **Neon** Postgres (free, Singapore `ap-southeast-1`, region can't change later) + **Render** web service (free, Singapore). Facts checked in their docs on 2026-12-26:
   - Neon free: 1 GB storage per project, 100 CU-hours/month, no card needed; compute sleeps after 5 min idle, wakes in a few hundred ms. **Pooled** URL (`-pooler` host, PgBouncer transaction mode) for the app; **direct** URL for migrations (advisory locks / session state don't work through the pooler)
   - `pg` 8.23 warns on `sslmode=require` (treated as `verify-full`): app URL uses `sslmode=verify-full`; the migration URL keeps Neon's `sslmode=require` (Prisma's schema engine reads it, not `pg`)
   - Render free: sleeps after 15 min without traffic, ~1 min cold start, 750 instance hours/month, no pre-deploy command (paid) → migrations run from the laptop by the user (`DATABASE_URL=<direct> pnpm api:migrate`) before pushing code that needs them. Render's own free Postgres expires after 30 days (why Neon)
   - Render: Node version from `NODE_VERSION` env > `.node-version` > `.nvmrc` > `engines` (build log confirms: Node 26.15.1 via `.node-version`, pnpm 12.16.1 from `packageManager`); Root Directory empty (whole workspace); health check path `/api/health` (new deploy goes live only when healthy, else the old one keeps running); sets `NODE_ENV=production` and `PORT` (default 10000); SIGTERM, then SIGKILL after 30 s. Proxy count not documented → calibrate `TRUST_PROXY` with a temporary `req.ip` check
   - Render settings: Root Directory empty; Build Command `pnpm install --frozen-lockfile --filter "@expense/api..." --filter expense-tracker && pnpm api:build` (only the API's packages: ~385 instead of ~876); Start Command `pnpm api:start`; Health Check Path `/api/health`; Instance Free, Singapore; Auto-Deploy on push to `main`
   - Render env vars (secrets live only in Render, never in git): `DATABASE_URL` = Neon **pooled** URL with `sslmode=verify-full`; `JWT_SECRET` = a **new** `openssl rand -hex 32` (not the local one); `TRUST_PROXY=3`; `CORS_ORIGINS` empty (no website yet)
   - **`TRUST_PROXY=3`, measured** with a temporary `/api/debug/ip` route: chain = client → Cloudflare (Delhi edge, `162.158.x`) → Render load balancer (private `10.x`, a different one per request) → a local proxy on the same machine (`::1`) → app. Express counts from the right, so 3 = the client's real IP; a faked `X-Forwarded-For: 1.2.3.4` stays ignored (tested). If rate limiting acts odd (everyone blocked together, or nobody) or the host changes (AWS), re-measure the same way
   - **Order for a deploy with a new migration:** first, from the laptop, `DATABASE_URL=<Neon direct URL> pnpm api:migrate`; then push. Old code keeps working on the new table shape only if migrations add things (new column / table) rather than rename or drop
   - A brief 502 can show while Render swaps the old instance for the new one
4. Mobile ✅. Done: `apps/mobile/.env.local` (git-ignored, dev only) = `EXPO_PUBLIC_API_URL=https://expense-tracker-n7mt.onrender.com/api`; comment it out (`#`) + restart `pnpm mobile` to go back to the local API. `api.ts` logs `API: <url>` in dev (`__DEV__`). Expo SDK 58 loads `.env.development.local` > `.env.local` > `.env.development` > `.env` for `expo start` (production builds use the `.production` files); `EXPO_PUBLIC_` values are pasted into the JS bundle at build time → public, never a secret; only `process.env.EXPO_PUBLIC_X` dot access is replaced. Release builds will get the URL from EAS environment variables, not `.env.local`. Password fields: `FormInput` shows an eye toggle on any `secureTextEntry` field (`icons.show` / `icons.hide`). Tested: register + login on iOS and Android with the same account (each device has its own refresh-token row; logout revokes only that device). Cold start: Render sleeps after 15 min and wakes in ~30-60 s, but api-client times out after 15 s. Queries survive (React Query retries twice: measured ~31 s to load Home); mutations don't retry on purpose (no double saves) → "Could not reach the server". Fix: `api.ts` `wakeServer()` sends a fire-and-forget `fetch(API_URL/health)` on app start and whenever `AppState` becomes `active`, so the server is awake by the time the user saves. Not a full fix (app left open and idle 15+ min); the real fix is a paid instance or the AWS step
5. **Later, as its own learning step: move the API to AWS EC2** (decided 2026-12-26: Render + Neon first). EC2 teaches what Render hides: Linux + SSH, systemd (restart on crash/reboot), nginx reverse proxy, Security Groups (firewall), HTTPS (Android blocks plain `http://` in release builds: domain + Let's Encrypt, or CloudFront's `*.cloudfront.net`). Keep Neon (EC2 in Singapore, next to it). AWS free plan (checked 2026-12-26): $100 credit + up to $100 more, ends after **6 months** or when credits run out, then the account is suspended unless upgraded to Paid (spend limit from $20/month). So create the AWS account only when starting this step

### Step 10 — Offline-first (switch to a **development build** here): 10.1–10.4 ✅ · 10.5 ⬅️ NEXT

`persistQueryClient` + **MMKV**, paused mutations resume via `onlineManager` + NetInfo. MMKV is native, so Expo Go is no longer enough: use `npx expo run:android` (Android SDK + Java 17 are installed) or EAS. On iPhone, a dev build needs Apple signing.

Sub-items (mix mode: **[user]** = the user types it with guidance, **[Claude]** = Claude writes it directly):

1. ✅ **[user] Development build (Android first).** Done 2026-12-26: app id `com.divesh.expensetracker` (both platforms), `expo-dev-client` ~58.0.23, built with `npx expo run:android --device` on a Vivo V2506 (prebuild also rewrote the `android` / `ios` scripts in `apps/mobile/package.json` to `expo run:*` and added `"version"`). Gotchas: the first Gradle wrapper download (`gradle-9.4.1-bin.zip`) has a 10 s read timeout → on a flaky network just re-run (or curl the zip into `~/.gradle/wrapper/dists/gradle-9.4.1-bin/<hash>/`); don't edit `android/` (regenerated). In a dev build `console.log` shows in the **Metro terminal**, not `adb logcat`. Two different "servers": `Cannot connect to Expo CLI` = Metro on the Mac (JS code), `Could not reach the server` = our API (data); a Render redeploy only helps the second. Debug tools that worked: `adb exec-out screencap -p > shot.png`, `adb shell run-as com.divesh.expensetracker ping <host>` (network as the app's own user). A burst of "Could not reach the server" right after the build went away on its own (server asleep / mid-redeploy); `fetch`, raw XHR and axios all reached the API. Original plan: Pick the permanent app id (`android.package` / `ios.bundleIdentifier` in `app.json`, e.g. `com.<name>.expensetracker`; it can never change once on the Play Store). `npx expo install expo-dev-client`, phone on USB with USB debugging, `npx expo run:android --device` (prebuild creates `android/` + `ios/`; both are already git-ignored in `apps/mobile/.gitignore`: CNG, they are regenerated). After that `pnpm mobile` targets the dev build instead of Expo Go. Rebuild (`npx expo prebuild --clean` + `run:android`) after adding a native library or changing `app.json`. iPhone: a local Xcode build with a free Apple ID is the only no-cost way (EAS device builds need the paid account); do it later
2. ✅ **[user + Claude] Persist the cache** (`49c7baf`; instant start `90fc881`). Code done 2026-12-26 (typecheck + lint pass), committed 2026-12-27 **without the phone test** (no phone at hand): run the test below on the first APK.
   - Installed: `react-native-mmkv` 4.3.2 + `react-native-nitro-modules` 0.37.2 (native → rebuilt with `npx expo run:android --device`, no config plugin needed), `@tanstack/react-query-persist-client` + `@tanstack/query-async-storage-persister` 5.108.9, and `@tanstack/react-query` bumped to 5.108.9.
   - `src/lib/storage.ts` (user): `createMMKV({ id: 'expense-tracker' })` + `queryCacheStorage` adapter (`getItem/setItem/removeItem` → MMKV `getString/set/remove`; `removeItem` must return void, so braces).
   - `src/lib/query-client.ts`: `CACHE_MAX_AGE` 24 h, `gcTime: CACHE_MAX_AGE`, `CACHE_BUSTER = '1'` (bump when cached API data changes shape), `persister = createAsyncStoragePersister({ storage: queryCacheStorage })` (saves at most once per second, always the latest state).
   - `_layout.tsx`: `PersistQueryClientProvider` with `persistOptions={{ persister, maxAge, buster }}` (queries wait while it restores).
   - `auth-store.ts` `signOut`: `queryClient.clear()` + `persister.removeClient()` (a quick app kill could beat the 1 s save → next user sees old data).
   - Home Budgets section: checked `isError` before data → offline showed an error despite cached budgets; now `!budgets.data`.
   - **Test to do (on the first APK):** open Home, Transactions, a budget → wait 2 s → kill the app → airplane mode ON → open: Home shows old data (since 10.3a no "Couldn't refresh" hint offline: queries pause, they don't fail), list shows → airplane OFF → pull to refresh works.
   - Gotchas: `npx expo install` did not bump the already-installed `@tanstack/react-query`, so pnpm had two `query-core` copies (5.108.4 + 5.108.9) → install it with an explicit version. pnpm picked 5.108.9, not the newest 5.108.10 (pnpm's minimum release age). iPhone Expo Go now crashes (no MMKV inside): iPhone needs its own dev build later. A transaction never opened before has no cached detail → error offline (fine).
   - ✅ **Instant start** (2026-12-27, phone test with the first APK). Problem: `restoreSession` waited for `/auth/me` before hiding the splash (up to 15 s with Render asleep) although the cache was there. Now `auth-store` saves the user in MMKV (`auth.user`) on every `signIn(user)` (`signIn(null)` keeps the old copy) and deletes it in `signOut` (logout + session expired). `loadSavedUser()` (broken JSON → `null`, so app start can't get stuck on `loading`). `restoreSession`: tokens + saved user → `enter(saved)` at once + `checkUserInBackground()` (`/auth/me`: updates name/email only if the same user id is still signed in; offline → ignored; rejected refresh token → api-client already signs out). No saved user (logged in before this version) → old path (wait for `/auth/me`). Unit test with stubs: 19 PASS. **Phone test:** log in once → kill the app → open with airplane mode ON → Home at once, no 15 s splash.
   - **Open issue + temp debug code:** on Android the app sometimes shows "Could not reach the server" / an endless spinner (e.g. Edit transaction) while the server is fine (health 0.12 s, app's network OK, TCP queues empty → the request may hang inside the app). Suspects: (a) `SecureStore.getItemAsync` hangs in the api-client request interceptor (axios timeout doesn't cover interceptors), (b) `/auth/refresh` uses plain `axios.post` with **no timeout** and every request waits on it (fits "~15 min after login"), (c) stale OkHttp connection. `apps/mobile/src/lib/api.ts` has **uncommitted TEMP DEBUG** logging (`DEBUG ->/<-/xx #n`, `DEBUG storage.get/set`, shown in the Metro terminal). When it happens again: copy the last `DEBUG` lines. Remove it with `git checkout -- apps/mobile/src/lib/api.ts` once fixed; never commit it.
3. ✅ **[user] Offline saves.** Only **add expense** gets queued offline; edit / delete / accounts / budgets / categories stay online-only (they fail at once offline, as before). Chunks:
   - ✅ **a. NetInfo → `onlineManager`** (`query-client.ts`, `8f22c5e`): `npx expo install @react-native-community/netinfo` (12.0.1, native → rebuild the dev build before running it on the phone), `onlineManager.setEventListener` with `!!state.isConnected`; mutations default `networkMode: 'always'` (otherwise every `mutateAsync` form would hang offline, and get saved + replayed later with no function). Effect on queries: offline they **pause** instead of failing (cached data stays, no "Couldn't refresh" hint; a screen with no cache spins until 10.4's offline UI); back online they refetch by themselves, after paused mutations resume
   - ✅ **b. Queue "add expense"** (2026-12-27, `f66c939`, phone test with the first APK). `mutations.ts`: one `createExpenseOptions = mutationOptions({ mutationKey: ['transactions', 'create'], networkMode: 'online', mutationFn, onMutate, onError, onSettled })` used by `useCreateExpense()` **and** `setupMutationDefaults()` (functions and callbacks can't be saved to disk: a mutation restored after an app kill gets them only from the defaults, found by `mutationKey`); it uses the module's `queryClient` (not inside a component). `_layout.tsx` calls `setupMutationDefaults()` at module scope (before the restore) and passes `onSuccess={resumeQueuedSaves}` to the provider (a provider prop, not inside `persistOptions`). `query-client.ts` `resumeQueuedSaves`: `await NetInfo.fetch()` → `onlineManager.setOnline` → `resumePausedMutations()`; without asking NetInfo first, a restored expense is sent while still offline (onlineManager starts as "online"), fails and is lost (shown by a test). `NewExpense.date` = ISO string from the moment Save is tapped (an expense synced later keeps its real time; string because it's saved as JSON), sent as `new Date(date)`. Only paused mutations are saved (React Query's default). Test with real React Query + persister, stubs for RN / NetInfo / API: 21 PASS (offline → paused + fake row; kill + restore → still paused; online → sent once with the tap time; flapping network → once; two queued → both once; restored + 400 → fake row removed + alert). Known: logout while offline drops queued expenses (`queryClient.clear()`) → warn in 10.4. **Phone test:** airplane ON → add ₹50 → row on Home → kill app → open (still offline): row still there → airplane OFF → it syncs, balance updates, date = when you added it
   - ✅ **c. Idempotency key** (2026-12-27; API `bda71bb`, migration `20261227140000_transaction_client_id`). Problem: a save can reach the server and still look failed on the phone (Render cold start: the request lands after the 15 s timeout) → a retry or resend made a second row. **API:** `Transaction.clientId String?` + `@@unique([userId, clientId])` (Postgres allows many NULLs → old rows / clients without it are fine); shared `clientId: z.uuid().optional()`; `createTransaction`: (1) `findByClientId` first → found = return that row (201, balance untouched); (2) create inside the `$transaction` with `clientId`; (3) two copies at the same moment both pass (1), the unique index lets one in, the other gets `P2002` (its whole DB transaction, balance included, rolls back) → return the winner. `return await` inside `try`, else `catch` misses the rejection. Tested on the scratch API: repeat → same id, balance once; 5 parallel copies → 1 row; same clientId for another user → own row; no clientId → old behaviour; bad id → 400. **Mobile:** `expo-crypto` `randomUUID()` (native; Hermes has no `crypto.randomUUID`) made once in `add.tsx` `onSave` (never in `mutationFn`, or every retry gets a new id) → `NewExpense.clientId` → sent. Create-expense now **retries** on no answer / 5xx, up to 3 times (1, 2, 4 s; waits for the network / app focus first); 4xx not retried; every other mutation still `retry: false` (no key). Offline test: 30 PASS (incl. 2 timeouts then OK → 3 tries with one clientId; 400 → 1 try + alert; offline after a timeout → retry waits, then sends; 4 timeouts → stop + alert). Known: an app kill **during** a request (not paused) loses that save from the queue (only paused mutations are saved); it may or may not have reached the server
   - **Deploy order for 10.3c:** migrate Neon first (`DATABASE_URL=<Neon direct URL> pnpm api:migrate`), then push (new API code on the old DB = 500 on every create; old code on the new DB is fine, the column is only added). Old app builds without `clientId` keep working (optional field). Done 2026-12-27 (`311f69e` pushed, live health OK)
4. ✅ **[Claude] Offline UI** (2026-12-27, `2738e15`, phone test with the first APK). `lib/network.ts`: `useIsOnline()` (`useSyncExternalStore` on `onlineManager`), `usePendingExpenses()` (`useIsMutating({ mutationKey: CREATE_EXPENSE_KEY })`, exported from `mutations.ts`: queued + sending now; other mutations not counted), `countExpenses(n)`. `components/OfflineBanner.tsx` (null when online; amber tint, wifi-slash icon; "You're offline" + "N expenses will sync when you're back online" or "Showing saved data. New expenses will sync later."; both texts in `text` color: muted fails contrast on the tint in light mode, 4.25) at the top of Home, Transactions (above search), Budgets, Accounts. `LoadingView` offline → "You're offline. This loads when you're back online." instead of an endless spinner (queries pause offline since 10.3a); Home, the Transactions list and Edit transaction use `LoadingView` now; Home's Budgets card says "Budgets load when you're back online". Edit transaction: `isPending && fetchStatus !== 'idle'` (offline the query is `paused`, so `isLoading` was false → it showed "Transaction not found"). `TransactionRow` `pending` → " · Not synced yet" (warning color) instead of the date; Home passes `tx.id < 0`. Settings logout: pending > 0 → "N expenses haven't reached the server yet. Logging out deletes them from this phone." + "Log out anyway". Icon `icons.offline` (`wifi.slash` / `wifi_off`). **Phone test:** airplane ON → banner on all 4 tabs; add an expense → row "Not synced yet" + banner "1 expense will sync…"; Settings → logout warns; a tab never opened → "You're offline" instead of a spinner; airplane OFF → banner goes, row syncs
5. ⬅️ **NEXT: [user] Release APK, free, no Play Store.** Decided 2027-01-01: no budget for the $25 Google Play developer account, so the app is shared **as an APK only** (no Play Store at all; every tool we pick must have a free plan). New concepts: EAS Build, build profiles, app signing (keystore), EAS environment variables → the user does it, Claude guides in small chunks. Ship Phase 2 here, before starting SMS. Rough plan (check each tool's current docs when we start):
   - **Why EAS Build (free plan, checked 2027-01-01):** 15 Android builds a month (low-priority queue, resets on the 1st; a free account can never be charged), Expo creates and stores the signing key, and the live `EXPO_PUBLIC_API_URL` comes from EAS environment variables (not `.env.local`). Quota used up → `eas build --local` (same config + key, builds on the Mac, no quota). A plain local `./gradlew assembleRelease` would sign with the debug key unless we set up our own keystore
   - **Signing key = the app's identity:** every new APK must be signed with the same key, otherwise Android refuses to install it over the old one (uninstall = the phone's local data is gone). EAS keeps the key; also download a backup (`eas credentials`)
   - **Before starting (user):** Expo account (free, expo.dev); `npm i -g eas-cli`
   - a. EAS setup: `eas login`, link the project, `eas build:configure` → `eas.json` profiles (development = dev client; preview = release **APK** on the live API)
   - b. First **preview APK** → install on the Vivo (link / QR from the build page, or `adb install`) → run every pending phone test: 10.2 cache (airplane test), instant start, 10.3b offline queue (add offline → kill → reopen → sync), 10.3c (no duplicate after a cold-start timeout), 10.4 offline UI, plus the open Android "Could not reach the server" issue (then remove the TEMP DEBUG code in `api.ts`)
   - c. Sharing + updates: send the APK (build page link or a GitHub Release); the other phone must allow "Install unknown apps". No store = no auto-update: a new version is a new APK installed over the old one (same key + higher `versionCode`). Later maybe EAS Update (over-the-air JS updates): check its free plan then
   - **Android developer verification (2027):** Google is rolling out "apps on certified Android phones must come from a verified developer" (Brazil, Indonesia, Singapore, Thailand since Sept 2026; globally in 2027). Installing on your own phone with ADB stays allowed. For friends' phones, once it reaches India: Google's free **limited distribution** account (no $25 fee, no government ID, limited number of devices; Google's timeline said launch Aug 2026) → check the current rules then

#### Roadmap left (as of 2026-12-27)

| What                                  | Size (original estimate) | Notes                                                                                                      |
| ------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------- |
| **10.5** Release APK (EAS, free)      | this step                | first APK + all pending phone tests; no Play Store                                                         |
| **Phase 3** Web dashboard             | ~1.5 weeks               | Vite + React, charts, filters, table, CSV export; needs a CORS whitelist + ESM build of the packages (§10) |
| **Phase 4** SMS auto-detect (Android) | ~3 weeks (biggest)       | parser, PENDING status, merchant rules, push; no Play SMS declaration needed (APK only)                    |
| **Phase 5** Smart features            | ~2 weeks                 | budget alerts, recurring, calendar, tags, RefreshToken cleanup cron                                        |
| **Phase 6** Release                   | under ~1 week            | Sentry, CI, v1.0 APK (GitHub Release); no Play review, closed test or store listing                        |

About **7–8 weeks** after 10.5. Alongside, when relevant: the deferred backend items (§9), the optional AWS EC2 move (Step 9.5 item 5), an iPhone dev build, housekeeping (§13).

---

## 9. What's LEFT — deferred backend items (do when relevant)

| #   | Item                                          | How / when                                                                                                                                                  |
| --- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3   | `PENDING` transactions must not touch balance | With Phase 4 (SMS). Add `status` enum; `balanceChanges` applies only to CONFIRMED                                                                           |
| 4   | Timezone                                      | Store UTC; client sends `from/to` as full ISO with offset (lists already do). Reports/budgets still use server-local month boundaries → accept a `tz` param |
| 11  | Reports via SQL                               | `monthly-trend` runs 12 queries; use one `groupBy`/raw SQL with `date_trunc('month', date)`. Only `reportService.sumByType` needs to change                 |
| 12  | pino logs + vitest/supertest tests            | Start with a unit test of the pure `balanceChanges()`, then auth + transfer flows                                                                           |
| —   | Category type vs transaction type             | Create/update accept an income category on an expense. Check `category.type === tx.type` (skip for transfers) in `transactionService`                       |
| —   | Budgets N+1                                   | `listBudgets` runs one aggregate per budget → one groupBy                                                                                                   |
| —   | `RefreshToken` cleanup                        | Cron (Phase 5) to delete expired/revoked rows                                                                                                               |
| —   | Web refresh token                             | Store it in an httpOnly cookie for web (Phase 3)                                                                                                            |
| —   | Login rate limit by IP + email                | IP-only limit blocks everyone behind one IP (same WiFi, college, mobile-data CGNAT). Key login failures by IP + email; keep a looser IP-only limit          |

---

## 10. Later phases (from the original roadmap)

### Phase 3 — Web dashboard (~1.5 weeks)

Vite + React Router + React Query + Zustand, TanStack Table (transactions), Recharts (reports), Tailwind + shadcn/ui. Login, summary cards, category pie, monthly trend, transaction table with filters, budget status, CSV export. ⚠️ `shared`/`api-client` currently build **CJS only**; Vite may need an ESM build (dual build) at that point. Needs a CORS whitelist on the API.

### Phase 4 — SMS auto-detect, Android only (~3 weeks)

- **Constraints:** iOS cannot read SMS (offer manual entry / "paste SMS" / iOS Shortcuts instead). Google Play restricts READ_SMS/RECEIVE_SMS and needs a Permissions Declaration Form ("SMS-based money management" exception) with in-app disclosure and a privacy policy; review takes 1–2 weeks. **We ship an APK only (no Play Store, decided 2027-01-01), so the Play form doesn't apply**; still ask the runtime permission with a clear in-app explanation of what is read and sent. Fallback: NotificationListenerService. Long term: Account Aggregator (Setu, Finvu).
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

Sentry (free plan), GitHub Actions CI (lint, typecheck, test, build), v1.0 release APK shared through a GitHub Release. API deploy moved up to Step 9.5. **APK only, no Play Store** (decided 2027-01-01, no budget for the $25 account): no Play SMS declaration, closed test or store listing. A short privacy note (what the app stores and sends) is still worth writing once SMS reading exists.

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
- **Contrast:** check every text color on the background it actually sits on (4.5:1). On a colored card don't use "muted" (semi-transparent) white; make hierarchy with size/weight. A chip on a colored card gets a dark overlay, not a light one. One brand color can't be both a fill under white text and text on a dark background: hence `primary` vs `primaryText`.
- **`theme.ts` + `theme/` folder:** `@/theme` resolves the file first, so a folder's `index.ts` is ignored until the file is deleted.
- **Typed routes:** after adding a screen, `router.push('/new')` fails typecheck until `.expo/types/router.d.ts` is regenerated: start the dev server once (`pnpm mobile`).
- **Hooks before the early `return`** (e.g. `if (status === 'loading') return null` in the root layout).
- **Render cold start options:** keep it awake for free with cron-job.org / UptimeRobot pinging `/api/health` every 10 min (one service 24/7 ≈ 744 h < 750 free h/month; `/api/health` doesn't touch the DB, so Neon stays cheap). Railway / Render Starter don't sleep but cost ~$5–7/month (no free plan on Railway). The real fix is offline-first (Step 10). User decided: later.
- **Live API login trouble:** switching the app from the local to the live API logs you out (different `JWT_SECRET`, empty live DB): register again. A password manager may autofill an **old** password for the same email (use the eye toggle to check). Every failed login/register (401, 409, 400) counts toward the shared 10-per-15-min limit, and all phones on one WiFi share one IP → `429 Too many attempts`. The count lives in server memory: wait 15 min or restart the Render service.
- **Postgres names from Prisma:** tables/columns keep the model's case, so SQL needs double quotes: `SELECT * FROM "User" ORDER BY "createdAt"`. On the live (Neon) DB run only `SELECT`.
- **Schema change without a migration file (drift):** if the DB got a change some other way (e.g. `prisma db push`), `prisma/migrations/` has no folder for it → Neon never gets it (`migrate deploy` only runs files), and the next `migrate dev` offers to **reset** (wipe) the local DB: never say yes. Fix: write the migration SQL by hand (`prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script` is read-only and shows what's missing), then `npx prisma migrate resolve --applied <folder name>` (records it, runs nothing). Check: `migrate status` up to date + that diff empty. Always create schema changes with `db:migrate --name ...`
- **Pasting:** paste only code blocks, not diffs (a pasted `...` broke `tsconfig.json`). VS Code: turn on format on save (Prettier) + `files.insertFinalNewline`.

---

## 13. Housekeeping TODO

- [ ] Delete the stale root `expense-tracker-roadmap.md` (an old copy of the assistant's memory saying "Phase 0 not started"; this file replaces it): `git rm expense-tracker-roadmap.md`
- [ ] Delete the accidental empty root file `pnpm`: `git rm pnpm`
- [x] Push to a **private GitHub repo** (done 2026-12-26, HTTPS + fine-grained token in the macOS keychain)
- [ ] Optional: switch to Node 24 LTS (Node 25 is not an LTS release)
