# Landing Page Copy (`LANDING_COPY.md`)

## Hero Headline (<= 10 words)
**Cut your LLM bill without breaking production quality.** *(8 words)*

## Subheadline (<= 25 words)
Audit 18 models across 6 providers in 60 seconds with deterministic math—model downgrades, caching, batching, and routing with zero double-counting. *(22 words)*

## Primary CTA Copy
**Run Free Cost Audit** *(Secondary CTA: "Paste Plain-English Stack")*

---

## Social Proof Block *(Mocked for MVP — Labeled Clearly)*
> *[Mocked placeholder social proof for MVP preview]*  
> **"TokenSlash showed us 64% of our GPT-4.1 calls were simple ticket classification. Switching to tiered routing + caching cut our monthly spend from $11,400 to $3,900 in one sprint."**  
> — *R. Mehta, VP Engineering at a Series A B2B SaaS (Mocked)*

---

## Frequently Asked Questions (FAQ)

### 1. Is my data stored?
No. Your workload numbers and cost calculations run locally in your browser and persist only in your own `localStorage`. If you use the optional plain-English intake, only your short workload description is sent to `/api/intake` for schema extraction and is never logged or persisted to a database.

### 2. How accurate is this?
Every dollar calculation is 100% deterministic—zero LLM math—using verified per-1M token, prompt caching, and batch rates documented in `PRICING_SOURCES.md`. Savings levers are applied sequentially (`Downgrade -> Caching -> Batch -> Routing -> Meterline`) so discounts never overlap or double-count.

### 3. Does this replace my LLM provider or require code changes?
Model downgrades, prompt caching, and batching can be applied directly in your existing OpenAI, Anthropic, Google, Mistral, DeepSeek, or Groq SDKs. Meterline's 20% gateway compression and automated routing simply act as a drop-in proxy if you want those savings managed automatically.

### 4. What if my workload is already optimized?
TokenSlash tells you honestly. If your total estimated savings are under `$50/month`, we flag your stack as already cost-efficient instead of inventing inflated savings.

### 5. Do I need an API key to try the plain-English intake?
No. `/api/intake` includes a deterministic rule-based fallback so plain-English parsing works immediately with zero API keys, and seamlessly upgrades if `OPENAI_API_KEY` or `GEMINI_API_KEY` is configured.
