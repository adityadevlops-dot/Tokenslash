# Automated Tests (`TESTS.md`)

TokenSlash uses **Vitest** to verify the model pricing catalog, deterministic 6-lever cost engine, and Zod schema validation for LLM intake payloads.

## How to Run

```bash
npm test
```

*(Also runs automatically in CI via `.github/workflows/ci.yml` on every push to `main`.)*

---

## Test Inventory (21 Tests Total)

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

### 3. `src/lib/__tests__/intakeParser.test.ts` (6 tests)
- `builds a system prompt containing all catalog models and forbids cost math`: Verifies the LLM prompt restricts output to catalog models and bans pricing math.
- `validates and canonicalizes provider to match catalog modelId`: Verifies provider normalization when an LLM returns a mismatched provider string.
- `rejects unknown or hallucinated modelId values`: Verifies uncataloged model IDs are rejected cleanly.
- `parses multi-workload plain English with requests, tokens, caching, and batch`: Verifies deterministic multi-line fallback extraction.
- `tracks inferredFields when input description omits details`: Verifies missing fields are flagged for user review.
- `POST /api/intake returns 400 on short/empty prompt and 200 on valid prompt`: Verifies API route request validation and structured response.

### 4. `src/lib/__tests__/reportFormatter.test.ts` (3 tests)
- `computes 5 lever shares whose percentages sum near 100%`: Verifies lever share math sums cleanly without rounding drift.
- `handles zero-savings workloads without NaN percentages`: Guards against division by zero when total savings is 0.
- `renders a clean Markdown audit report with spend, levers, and workload summary`: Verifies Markdown audit export formatting.
