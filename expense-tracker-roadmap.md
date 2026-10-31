---
name: expense-tracker-roadmap
description: "User's own roadmap doc for the expense tracker (phases 0-6) and where the project stands against it"
metadata:
  node_type: memory
  type: project
  originSessionId: c71bc74a-979c-40da-bc9e-32f67b060a2a
  modified: 2026-09-29T16:48:18.064Z
---

User shared their roadmap doc on 2026-09-29. It isn't saved in the repo, so ask them to paste it again if details are needed.

Phases: 0 backend hardening (Decimal money, refresh tokens, Zod, service layer + AppError, cursor pagination, indexes, seed default categories on register, balance tests) → 1 monorepo (pnpm + Turborepo, packages/shared + api-client) → 2 mobile MVP (Expo, manual entry, amount-first flow, offline) → 3 web dashboard (Vite + React) → 4 SMS auto-detect (Android, PENDING txns, MerchantRule, sms-batch/confirm/reject) → 5 smart features (FCM budget alerts, recurring) → 6 release.

Note: the roadmap switches web from Next.js to Vite + React, and moves backend to apps/api.

Status on 2026-09-29: Phase 0 not started. Core CRUD exists, but money is still Float, auth is a single 7d JWT, there's no Zod/helmet/rate-limit/service layer/tests/index/seed, and pagination is offset-based.

Related: [[expense-tracker-project]]
