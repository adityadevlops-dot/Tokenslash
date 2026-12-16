# Automated Tests (`TESTS.md`)

TokenSlash uses **Vitest** to verify the model pricing catalog, deterministic 6-lever cost engine, and Zod schema validation for LLM intake payloads.

## How to Run

```bash
npm test
```

*(Also runs automatically in CI via `.github/workflows/ci.yml` on every push to `main`.)*

---

## Test Inventory (12 Tests Total)

### 1. `src/data/__tests__/models.test.ts` (2 tests)
- `includes all six required providers with frontier, mid, and small models each`: Verifies OpenAI, Anthropic, Google, Mistral, DeepSeek, and Groq each have all 3 quality tiers.
- `has positive input/output pricing and valid pricing URLs for every model`: Ensures no zero/negative pricing or missing official source URLs.

### 2. `src/lib/__tests__/costEngine.test.ts` (10 tests)
- `computes exact current monthly spend from published per-token prices`: Verifies baseline USD spend calculation.
- `downgrades expensive frontier model when good_enough allows mid/small tier`: Verifies model downgrade selection and savings.
- `never double-counts caching + downgrade + batch + routing`: Proves sequential lever application sums cleanly to `totalMonthlySavings` without overlapping discounts.
- `computes zero caching savings for providers without native caching (Mistral)`: Verifies `null` cache pricing handling.
- `sets routingSavings to 0 when target model is already small tier`: Prevents double-counting routing on already-small models.
- `applies 50% batch discount accurately on batchEligibleShare`: Verifies batch pricing math.
- `flags high-savings workloads (>= $1,000/month) for Meterline CTA`: Verifies `isHighSavings` threshold.
- `flags low-savings workloads (< $50/month) honestly as already efficient`: Verifies `isAlreadyEfficient` threshold (`< $50/month`).
- `accepts valid structured LLM intake JSON output`: Verifies Zod `IntakePayloadSchema` accepts valid AI-extracted workloads.
- `rejects malformed LLM output with out-of-range or missing fields`: Verifies invalid LLM JSON is caught so the UI falls back to the manual form.
