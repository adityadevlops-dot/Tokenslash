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
