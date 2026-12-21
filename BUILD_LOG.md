# Build Log

## Day 1 — 2026-12-16
**Hours worked:** 2.5
**Shipped today:**
- Named the product **TokenSlash** and scaffolded the Next.js (App Router) + TypeScript + Tailwind CSS project.
- Verified and documented official 2026 per-1M-token, prompt caching, and batch pricing across 6 providers (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, Groq) in `PRICING_SOURCES.md` and `src/data/models.ts`.
- Defined task-type quality tier mappings (`frontier`, `mid`, `small`) and routing split assumptions in `MODEL_TIERS.md`.
- Added Zod workload schemas in `src/types/workload.ts` and GitHub Actions CI workflow (`.github/workflows/ci.yml`).
**Learned:**
- Prompt caching economics vary sharply by provider (e.g., Anthropic charges 1.25x on cache write vs 0.05x on read, while Mistral has flat pricing without cache discounts), so caching math must be model-specific rather than a flat percentage.
**Stuck on:**
- None yet; need to ensure the deterministic cost engine strictly avoids double-counting caching + downgrade savings tomorrow.
**Tomorrow:**
- Implement the deterministic 6-lever cost engine (`src/lib/costEngine.ts`), write 8+ Vitest unit tests (`TESTS.md`), and build the persistent multi-line Workload Form UI.

## Day 2 — 2026-12-16
**Hours worked:** 3
**Shipped today:**
- Fixed GitHub Actions CI `Type check` step in `.github/workflows/ci.yml` to run `npx next typegen && npx tsc --noEmit` before checking types on a clean checkout.
- Built deterministic 6-lever cost optimization engine (`src/lib/costEngine.ts`) covering model downgrade, prompt caching, batch processing, tiered routing (60% easy -> small tier), and Meterline 20% token compression without double-counting.
- Added 10 Vitest unit tests in `src/lib/__tests__/costEngine.test.ts` (bringing total suite to 12 tests) and documented the test inventory in `TESTS.md`.
- Built persistent multi-line workload calculator (`src/components/WorkloadCalculator.tsx`) with `localStorage` persistence and wired it into `src/app/page.tsx`.
**Learned:** Next.js 16 `tsconfig.json` references `.next/types/**/*.ts`, so CI must generate route types via `npx next typegen` before running `tsc --noEmit`.
**Stuck on:** None.
**Tomorrow:** Build `/api/intake` plain-English workload parser with strict schema validation and integrate it into the calculator UI.

## Day 2 (Off) — 2026-12-17
**Hours worked:** 0
**Shipped today:** None — spent the day attending a scheduled Database Intern interview (Udu Labs) and submitting internship applications.
**Learned:** Keeping Day 2's deterministic engine green in CI meant zero broken state while away from the repo.
**Stuck on:** None.
**Tomorrow:** Build `/api/intake` plain-English workload parser with strict schema validation.

## Day 3 — 2026-12-18
**Hours worked:** 2.5
**Shipped today:**
- Built `src/lib/intakeParser.ts` with `buildIntakeSystemPrompt`, strict `validateAndNormalizeIntake` (Zod + catalog `modelId` verification + canonical provider normalization), and `parsePlainEnglishFallback` for zero-key local/offline reliability.
- Built `POST /api/intake` route handler (`src/app/api/intake/route.ts`) supporting `OPENAI_API_KEY` and `GEMINI_API_KEY` with strict schema validation and deterministic fallback.
- Integrated "0. Describe in Plain English (Optional Intake)" into `src/components/WorkloadCalculator.tsx` with 3 one-click example prompts, loading/error states, assumptions banner, and `inferred` field badges on parsed workload lines.
- Added 6 Vitest tests in `src/lib/__tests__/intakeParser.test.ts` (bringing total suite to 18 tests) and updated `TESTS.md`.
**Learned:** Separating LLM extraction from deterministic cost math (and gating every LLM response through Zod + catalog ID checks) prevents hallucinated models and silent calculation errors.
**Stuck on:** None.
**Tomorrow:** Add side-by-side Model Comparison / Trade-off cards, annual savings projection, and Meterline high-savings vs already-efficient CTA polish.

## Day 4 — 2026-12-19
**Hours worked:** 2.5
**Shipped today:**
- Added `src/lib/reportFormatter.ts` with `computeLeverShares` and `buildMarkdownAuditReport` for transparent lever attribution and shareable audit exports.
- Upgraded `src/components/WorkloadCalculator.tsx` with a 6-lever sequential savings breakdown bar chart, per-line lever savings pills, `#1 Best Match` highlighting on model comparison cards, interactive Meterline Gateway brief toggle, and one-click **Copy Cost Audit (MD)** + **Export JSON** buttons.
- Added 3 Vitest unit tests in `src/lib/__tests__/reportFormatter.test.ts` (bringing total suite to 21 tests) and updated `TESTS.md`.
**Learned:** Showing exact dollar and percentage attribution per optimization lever alongside per-line pills makes the zero-double-counting guarantee immediately verifiable in the UI.
**Stuck on:** None.
**Tomorrow:** Final README polish, production `npm run build` verification, live deployment check, and end-to-end submission prep.

## Day 5 — 2026-12-20
**Hours worked:** 2
**Shipped today:**
- Replaced boilerplate `README.md` with full TokenSlash documentation (architecture, sequential 6-lever math, `/api/intake`, local setup, and doc index).
- Added `.env.example` documenting optional `OPENAI_API_KEY` / `GEMINI_API_KEY` configuration alongside the zero-key deterministic fallback.
- Ran full pre-submission verification (`npm run lint`, `npx next typegen && npx tsc --noEmit`, `npm test` — 21/21 passing, and production `npm run build`).
**Learned:** Documenting exact sequential lever ordering alongside verifiable pricing sources and deterministic tests makes cost-optimization claims auditable by engineering reviewers.
**Stuck on:** None.
**Next:** Final submission via Credex form and Internshala.

## Day 6 — 2026-12-21
**Hours worked:** 2
**Shipped today:**
- Redesigned TokenSlash UI (`src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`, `src/components/WorkloadCalculator.tsx`) with warm alabaster (`#FAF8F5`) surfaces, burnt orange (`#EA580C`) accents, and `Forum` display typography.
- Added `DEVLOG.md` pointer alongside `BUILD_LOG.md` and verified all 21 Vitest tests, ESLint, TypeScript, and production `next build` pass cleanly.
**Learned:** Swapping generic dark-slate cards for high-contrast warm editorial typography (`Forum` + tabular `JetBrains Mono`) makes financial breakdowns significantly easier to scan.
**Stuck on:** Final Vercel production deploy & 1–2 min Loom demo recording before submitting the Credex form.
**Next:** Deploy `main` to Vercel, add live URL + screenshots + video link to `README.md`, and submit before 11:59 PM IST.
