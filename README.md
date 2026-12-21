# TokenSlash — Deterministic LLM Cost Optimizer

**TokenSlash** helps engineering teams audit their monthly LLM spend and uncover real, non-overlapping savings across **18 models and 6 providers** (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq), plus **Meterline** gateway compression.

All dollar math is **100% deterministic**—LLMs are used strictly for optional plain-English workload extraction (`/api/intake`), never for calculating prices or savings.

---

## Key Features

- **6-Lever Sequential Cost Engine (`src/lib/costEngine.ts`):**
  1. **Model Downgrade:** Matches each task (`chat`, `classification`, `summarisation`, `code_generation`, `rag_qa`, `agentic`) and quality bar (`must_stay_frontier`, `good_enough`, `cheapest_that_works`) to the cheapest qualifying model.
  2. **Prompt Caching:** Applies model-specific cache write/read rates on the repeated prefix share (`null` where unsupported, e.g. Mistral).
  3. **Batch API Discount:** Applies provider batch discount (50% off) on the `batchEligibleShare` of remaining non-cached spend.
  4. **Tiered Routing:** Routes 60% of routine traffic to the cheapest `small`-tier model when the target model is `mid` or `frontier`.
  5. **Meterline Gateway (20%):** Applies 20% token compression on the post-optimization baseline—with zero double-counting.
- **Plain-English Intake (`POST /api/intake`):** Optional natural-language parser gated by strict Zod + catalog `modelId` validation (`src/lib/intakeParser.ts`), supporting `OPENAI_API_KEY`, `GEMINI_API_KEY`, or zero-key deterministic fallback.
- **Interactive UI (`src/components/WorkloadCalculator.tsx`):** Persistent multi-line workload editor (`localStorage`), sequential lever breakdown chart, `#1 Best Match` model comparison cards, and one-click **Copy Cost Audit (MD)** / **Export JSON**.
- **Honest Thresholds:** Flags `>= $1,000/month` savings for Meterline gateway rollout and honestly reports `< $50/month` workloads as already cost-efficient.

---

## Decisions (5 Key Trade-Offs)

1. **Sequential Deterministic Engine vs. Independent Percentage Discounts:** Multiplying or adding `%` discounts independently inflates savings above 100%. We apply levers sequentially (`Downgrade -> Prompt Caching -> Batch -> Tiered Routing -> Meterline 20%`) on the remaining balance—trading slightly more complex code for auditable, zero-double-counting math.
2. **LLMs Strictly Isolated to Intake Parsing:** We never let an LLM compute dollar costs. Keeping all pricing math in pure TypeScript (`src/lib/costEngine.ts`) eliminates arithmetic hallucinations and makes the engine unit-testable in milliseconds.
3. **Zero-Key Deterministic Fallback on `/api/intake`:** Instead of failing with HTTP 503 when `OPENAI_API_KEY` / `GEMINI_API_KEY` is absent, `parsePlainEnglishFallback()` extracts structured workloads locally. Trade-off: lower nuance on ambiguous prose, in exchange for 100% reliability for evaluators without API keys.
4. **`localStorage` Persistence Over a Backend Database:** Skipping auth and Postgres for the MVP lets any visitor run and save a multi-line audit in under 60 seconds with zero setup, trading cross-device sync for instant time-to-value.
5. **Static Verified Catalog (`models.ts`) Over Live Web Scraping:** Scraping pricing pages at runtime is brittle and slow. Storing verified rates with source URLs in `PRICING_SOURCES.md` guarantees reproducible numbers and fast CI tests.

---

## Live Demo, Screenshots & Video

- **Live Deployed URL:** [https://tokenslash.vercel.app/](https://tokenslash.vercel.app/)
- **Demo Video:** *Pending recording link*
- **Screenshots:**
  - ![TokenSlash Hero and Natural-Language Intake](./docs/screenshots/01-hero-intake.png)
  - ![TokenSlash Workload Calculator Form](./docs/screenshots/02-workload-form.png)
  - ![TokenSlash Deterministic Cost Breakdown](./docs/screenshots/03-cost-breakdown.png)

---

## Documentation

- [`PRICING_SOURCES.md`](./PRICING_SOURCES.md) — Verified per-1M token, caching, and batch pricing sources across all 6 providers.
- [`MODEL_TIERS.md`](./MODEL_TIERS.md) — Quality tier definitions (`frontier`, `mid`, `small`) and task-type mappings.
- [`TESTS.md`](./TESTS.md) — Vitest automated test inventory (21 tests across 4 suites).
- [`BUILD_LOG.md`](./BUILD_LOG.md) — Daily engineering log across 5 build days.

---

## Local Setup & Verification

```bash
npm install
npm run lint
npx next typegen && npx tsc --noEmit
npm test
npm run build
npm run dev
```

Open `http://localhost:3000`.

### Optional Environment Variables (`.env.example`)
`/api/intake` works out of the box via deterministic rule-based extraction. To enable LLM-powered extraction, copy `.env.example` to `.env.local` and set either:
- `OPENAI_API_KEY`
- `GEMINI_API_KEY`
