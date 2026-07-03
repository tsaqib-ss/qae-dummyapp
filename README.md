# minishop — e-commerce monorepo (Playwright E2E target)

Minimalist demo e-commerce app, built as a QA target. FE and BE are separate apps.

```
apps/api    Fastify + Prisma + SQLite  (BE, :3001)
apps/web    SvelteKit + Tailwind        (FE, :5173)
packages/shared   shared TS types + zod schemas
e2e         Playwright tests
```

## E2E flow

```
E2E
├── APP { web (FE), api (BE) }
├── Playbook  → Playwright global-setup
│      └── Data Seeding ── POST /test/reset + /test/seed (BE API) ──► Test Data (SQLite)
└── Test (specs) ──► Report (playwright-report/ + report/results.json)
```

Seeding goes **through the BE API** (`/test/*`, exposed only when `TEST_MODE=1`), matching the diagram's `BE → Test Data` arrow.

## Setup

```bash
pnpm install
pnpm --filter @qae/api db:migrate   # creates prisma migrations + dev.db
pnpm --filter @qae/api db:seed      # seed dev data
```

## Run (dev)

```bash
pnpm dev            # api + web together
# api  → http://localhost:3001   web → http://localhost:5173
```

Demo login: `demo@example.com` / `password123`

## E2E

```bash
pnpm exec playwright install chromium   # once
pnpm test:e2e           # boots api(TEST_MODE)+web, seeds via API, runs specs
pnpm test:e2e:report    # open HTML report
```

Playwright's `webServer` boots both apps against an isolated `test.db`; `global-setup.ts` resets + seeds before the suite.
