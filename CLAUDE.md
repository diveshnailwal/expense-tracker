# Expense Tracker monorepo

**Before doing anything, read `docs/PROJECT_PLAN.md`.** It has the full status, the next step, the API reference, the gotchas, and how we work.

## Working style (short version)

- Learning project. Go one roadmap item at a time; never do a whole phase at once.
- Give code in chat with the exact file + location. The **user pastes it**. Don't edit project files unless the user explicitly asks you to fix something yourself.
- Reply in **Hinglish**, short and to the point. After each step explain: what changed → why → pattern/concept → gotchas. No basics, no quizzes.
- Explain things in **easy, simple words**, straight to the point. No jargon-heavy or long theory; if a technical term is needed, give a one-line plain meaning (small example/analogy is fine).
- Verify code in a scratchpad copy of the repo first (throwaway DB `expense_tracker_scratch_test`, API on port 5001). Never write to the user's real DB.
- When the user says "done", check their work (`pnpm typecheck`, `git status`, diff) before moving on.
- The user runs migrations and git commits. Confirm before any migration.

## Commands (from the repo root)

`pnpm dev` (API :5000 + package watchers) · `pnpm mobile` (Expo, separate terminal) · `pnpm typecheck` · `pnpm lint` · `pnpm format`
Expo packages: `cd apps/mobile && npx expo install <pkg>`. Prisma: `pnpm --filter @expense/api db:migrate --name <name>`.
