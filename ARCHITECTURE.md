# System Architecture (`ARCHITECTURE.md`)

## 1. High-Level System Diagram

```mermaid
flowchart LR
    U["User (Engineering Lead / Founder)"] -->|"Plain English or Form Input"| UI["WorkloadCalculator.tsx (Next.js Client)"]
    UI -->|"POST /api/intake { prompt }"| API["/api/intake Route Handler"]
    API -->|"OPENAI_API_KEY / GEMINI_API_KEY"| LLM["LLM Extractor (JSON Mode, Temp 0)"]
    API -->|"No Key / LLM Error Fallback"| FB["Deterministic Rule-Based Parser"]
    LLM -->|"Raw JSON"| ZOD["validateAndNormalizeIntake() (Zod + 18-Model Catalog Check)"]
    FB -->|"Structured IntakePayload"| UI
    ZOD -->|"Validated IntakePayload"| UI
    UI -->|"WorkloadLine[]"| ENG["costEngine.ts (6-Lever Deterministic Math)"]
    ENG -->|"WorkloadReport"| UI
    UI -->|"Auto-save"| LS["Browser localStorage (tokenslash:workload:v1)"]
    UI -->|"Export"| EXP["Markdown Audit / JSON Download"]
```

---

## 2. Data Flow: Plain-English Input to Final Report

1. **Optional Natural-Language Intake:** The user enters plain-English usage (e.g., *"50k/mo support chat on Claude Sonnet 5.5, 2k input, 70% repeated system prompt"*) and submits to `POST /api/intake`.
2. **Bounded Extraction (`src/app/api/intake/route.ts`):** Request size is capped (`3–4000` chars). If `OPENAI_API_KEY` or `GEMINI_API_KEY` is configured, the server sends a strict JSON-only system prompt (`buildIntakeSystemPrompt()`) listing all 18 allowed `modelId`s. If no key is set or the LLM fails, `parsePlainEnglishFallback()` runs locally.
3. **Schema & Catalog Gate (`src/lib/intakeParser.ts`):** `validateAndNormalizeIntake()` validates against `IntakePayloadSchema` (Zod), rejects unknown `modelId`s, and canonicalizes `provider` to match `src/data/models.ts`.
4. **Deterministic Cost Engine (`src/lib/costEngine.ts`):** The client populates the editable workload form (persisted in `localStorage`) and runs `analyzeWorkload(lines)` locally. Each line is evaluated sequentially (`Downgrade -> Prompt Caching -> Batch API -> Tiered Routing -> Meterline 20%`) with zero LLM involvement and zero double-counting.
5. **Audit Rendering & Export (`src/lib/reportFormatter.ts`):** Results render as monthly/annual savings, a 5-lever sequential attribution chart, `#1 Best Match` model cards, and one-click Markdown/JSON audit exports.

---

## 3. Why This Stack

- **Next.js 16 (App Router) + TypeScript:** Gives us server-side `/api/intake` (keeping API keys off the client) alongside zero-latency client-side deterministic math in a single deployable repo.
- **Zod:** Runtime schema enforcement at the untrusted LLM boundary prevents hallucinated models or out-of-range token counts from crashing the calculator.
- **Tailwind CSS + `localStorage`:** Keeps the MVP fast and stateless on the server—no database setup or auth wall blocks a first-time user from running an audit in under 60 seconds.
- **Vitest:** Fast TypeScript-native test runner for verifying pricing math, lever non-overlap, and schema rejection in CI.

---

## 4. Keeping LLM Cost and Latency Bounded

- **LLMs Never Run in the Math Loop:** Every slider/input edit recomputes locally in `< 1 ms` with `$0` API cost.
- **Input & Model Caps:** Prompts are capped at `4,000` characters (`RequestSchema`), `temperature: 0`, and routed to fast, low-cost extraction models (`gpt-4o-mini` / `gemini-2.0-flash`).
- **Zero-Key Fallback:** When no API key is configured or an upstream provider errors/times out, the deterministic parser handles extraction at `0 ms` network latency and `$0` cost.

---

## 5. Scaling to 10,000 Reports per Day

To handle 10,000 reports/day (~7 reports/min average, ~50–100 peak):
1. **Rate Limiting & Caching:** Add Redis/Upstash sliding-window rate limits per IP on `/api/intake` and cache normalized prompt hashes (24h TTL) to avoid duplicate LLM calls.
2. **Shareable Permalinks:** Persist finalized `WorkloadReport` snapshots in Postgres/Supabase with a short UUID (`/r/[id]`) so teams can share audits with CFOs/CTOs via link instead of pasting Markdown.
3. **Async Queue & Telemetry:** Offload batch CSV/log-file audits to a background worker queue and emit OpenTelemetry spans for `/api/intake` p95 latency and fallback rate.
4. **Automated Pricing Sync:** Replace static `src/data/models.ts` updates with a scheduled daily pricing-diff job that opens a PR when provider pricing pages change.
