# Pricing Sources

All per-million-token (1M tokens) prices are in USD and were checked on **2026-12-16** from official provider pricing pages and documentation.

---

## OpenAI
- **GPT-4.1** (Flagship): input `$2.00` / output `$8.00` per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-16
  - Prompt caching: write `$2.00` (no surcharge) / read `$0.50` per 1M tokens (75% off) — https://openai.com/api/pricing/ — checked 2026-12-16
  - Batch API: input `$1.00` / output `$4.00` per 1M tokens (50% off) — https://openai.com/api/pricing/ — checked 2026-12-16
- **GPT-4o** (Mid-tier / Multimodal): input `$2.50` / output `$10.00` per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-16
  - Prompt caching: write `$2.50` / read `$1.25` per 1M tokens (50% off) — https://openai.com/api/pricing/ — checked 2026-12-16
  - Batch API: input `$1.25` / output `$5.00` per 1M tokens (50% off) — https://openai.com/api/pricing/ — checked 2026-12-16
- **GPT-4o-mini** (Smallest): input `$0.15` / output `$0.60` per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-16
  - Prompt caching: write `$0.15` / read `$0.075` per 1M tokens (50% off) — https://openai.com/api/pricing/ — checked 2026-12-16
  - Batch API: input `$0.075` / output `$0.30` per 1M tokens (50% off) — https://openai.com/api/pricing/ — checked 2026-12-16

---

## Anthropic
- **Claude Opus 5.5** (Flagship): input `$4.00` / output `$20.00` per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-16
  - Prompt caching: write `$5.00` (1.25x, 5-min TTL) / read `$0.20` (0.05x) per 1M tokens — https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching — checked 2026-12-16
  - Batch API: input `$2.00` / output `$10.00` per 1M tokens (50% off) — https://www.anthropic.com/pricing — checked 2026-12-16
- **Claude Sonnet 5.5** (Mid-tier): input `$2.00` / output `$10.00` per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-16
  - Prompt caching: write `$2.50` (1.25x) / read `$0.10` (0.05x) per 1M tokens — https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching — checked 2026-12-16
  - Batch API: input `$1.00` / output `$5.00` per 1M tokens (50% off) — https://www.anthropic.com/pricing — checked 2026-12-16
- **Claude Haiku 5.5** (Smallest): input `$0.10` / output `$0.50` per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-16
  - Prompt caching: write `$0.125` (1.25x) / read `$0.01` (0.10x) per 1M tokens — https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching — checked 2026-12-16
  - Batch API: input `$0.05` / output `$0.25` per 1M tokens (50% off) — https://www.anthropic.com/pricing — checked 2026-12-16

---

## Google (Gemini)
- **Gemini 4 Pro / Carbon** (Flagship): input `$2.00` / output `$12.00` per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Prompt caching: write `$2.00` / read `$0.50` per 1M tokens (75% off) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Batch API: input `$1.00` / output `$6.00` per 1M tokens (50% off) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- **Gemini 3.8 Flash** (Mid-tier): input `$0.50` / output `$2.50` per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Prompt caching: write `$0.50` / read `$0.125` per 1M tokens (75% off) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Batch API: input `$0.25` / output `$1.25` per 1M tokens (50% off) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- **Gemini 3.1 Flash-Lite** (Smallest): input `$0.25` / output `$1.50` per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Prompt caching: write `$0.25` / read `$0.0625` per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Batch API: input `$0.125` / output `$0.75` per 1M tokens (50% off) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16

---

## Mistral
- **Mistral Large** (Flagship): input `$0.50` / output `$1.50` per 1M tokens — https://mistral.ai/pricing — checked 2026-12-16
  - Prompt caching: not natively offered in standard flat pricing (0% cache discount assumed) — https://mistral.ai/pricing — checked 2026-12-16
  - Batch API: input `$0.25` / output `$0.75` per 1M tokens (50% off) — https://docs.mistral.ai/capabilities/batch/ — checked 2026-12-16
- **Mistral Small 4** (Mid-tier): input `$0.15` / output `$0.60` per 1M tokens — https://mistral.ai/pricing — checked 2026-12-16
  - Batch API: input `$0.075` / output `$0.30` per 1M tokens (50% off) — https://docs.mistral.ai/capabilities/batch/ — checked 2026-12-16
- **Ministral 8B** (Smallest): input `$0.10` / output `$0.10` per 1M tokens — https://mistral.ai/pricing — checked 2026-12-16
  - Batch API: input `$0.05` / output `$0.05` per 1M tokens (50% off) — https://docs.mistral.ai/capabilities/batch/ — checked 2026-12-16

---

## DeepSeek
- **DeepSeek Pro / Reasoner** (Flagship): input `$0.90` / output `$3.60` per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
  - Prompt caching: write `$0.90` / read `$0.09` per 1M tokens (90% off cache hit) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
  - Batch / Off-peak discount: 50% off (`$0.45` input / `$1.80` output) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- **DeepSeek V4.1 Flash (Peak)** (Mid-tier): input `$0.30` / output `$1.20` per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
  - Prompt caching: write `$0.30` / read `$0.03` per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
  - Off-peak / Batch (50% off): input `$0.15` / output `$0.60` per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- **DeepSeek V4.1 Flash (Off-Peak)** (Smallest / Economy): input `$0.15` / output `$0.60` per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
  - Prompt caching: write `$0.15` / read `$0.006` per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16

---

## Hosted Open-Weight (Groq)
- **GPT-OSS 120B (Groq)** (Flagship Open-Weight): input `$0.15` / output `$0.60` per 1M tokens — https://groq.com/pricing — checked 2026-12-16
  - Prompt caching: read `$0.075` per 1M tokens (50% off) — https://groq.com/pricing — checked 2026-12-16
  - Batch API: input `$0.075` / output `$0.30` per 1M tokens (50% off) — https://groq.com/pricing — checked 2026-12-16
- **Llama 3.3 70B (Groq / Together)** (Mid-tier Open-Weight): input `$0.59` / output `$0.79` per 1M tokens — https://groq.com/pricing — checked 2026-12-16
  - Batch API: input `$0.295` / output `$0.395` per 1M tokens (50% off) — https://groq.com/pricing — checked 2026-12-16
- **GPT-OSS 20B (Groq)** (Smallest Open-Weight): input `$0.075` / output `$0.30` per 1M tokens — https://groq.com/pricing — checked 2026-12-16
  - Prompt caching: read `$0.0375` per 1M tokens (50% off) — https://groq.com/pricing — checked 2026-12-16
  - Batch API: input `$0.0375` / output `$0.15` per 1M tokens (50% off) — https://groq.com/pricing — checked 2026-12-16
