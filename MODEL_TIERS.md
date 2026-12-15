# Model Tiers & Quality Mapping

TokenSlash groups 18 current models across 6 providers into **three quality tiers** (`frontier`, `mid`, `small`) and maps user quality requirements (`must_stay_frontier`, `good_enough`, `cheapest_that_works`) per task type.

## Quality Tiers Overview

| Tier | Models | Intended Use | Source / Benchmark Reference |
| :--- | :--- | :--- | :--- |
| **Frontier (`frontier`)** | OpenAI `GPT-4.1`, Anthropic `Claude Opus 5.5`, Google `Gemini 4 Pro`, Mistral `Mistral Large`, DeepSeek `DeepSeek Pro`, Groq `GPT-OSS 120B` | Complex multi-step reasoning, subtle coding, high-stakes agentic workflows | [LMSYS Chatbot Arena](https://lmarena.ai/) & [Artificial Analysis](https://artificialanalysis.ai/) |
| **Mid-Tier (`mid`)** | OpenAI `GPT-4o`, Anthropic `Claude Sonnet 5.5`, Google `Gemini 3.8 Flash`, Mistral `Mistral Small 4`, DeepSeek `DeepSeek V4.1 Flash`, Groq `Llama 3.3 70B` | Production chat, RAG/Q&A, summarization, standard code generation | [OpenAI Model Docs](https://platform.openai.com/docs/models), [Anthropic Models](https://docs.anthropic.com/en/docs/about-claude/models), [Gemini Docs](https://ai.google.dev/gemini-api/docs/models) |
| **Small (`small`)** | OpenAI `GPT-4o-mini`, Anthropic `Claude Haiku 5.5`, Google `Gemini 3.1 Flash-Lite`, Mistral `Ministral 8B`, DeepSeek `DeepSeek V4.1 Off-Peak`, Groq `GPT-OSS 20B` | Classification, tagging, entity extraction, short summarization, simple routing | [Artificial Analysis](https://artificialanalysis.ai/), [Groq Docs](https://console.groq.com/docs/models), [Mistral Docs](https://docs.mistral.ai/getting-started/models/models_overview/) |

---

## Task-Type Tier Eligibility

How TokenSlash maps `(taskType, qualityRequirement)` to the **minimum acceptable tier**:

| Task Type | `must_stay_frontier` | `good_enough` | `cheapest_that_works` |
| :--- | :--- | :--- | :--- |
| `chat` | `frontier` | `mid` | `small` |
| `classification` | `frontier` | `small` | `small` |
| `summarisation` | `frontier` | `small` | `small` |
| `code_generation` | `frontier` | `mid` | `mid` |
| `rag_qa` | `frontier` | `mid` | `small` |
| `agentic` | `frontier` | `frontier` | `mid` |

### Engineering Judgment Notes
1. **Classification & Summarization (`good_enough` -> `small`):** Deterministic extraction, ticket tagging, and short summaries show negligible quality loss on modern small models (`Haiku 5.5`, `GPT-4o-mini`, `GPT-OSS 20B`) while cutting token cost by 10x–30x.
2. **Code Generation (`cheapest_that_works` -> `mid`):** Ultra-small 8B–20B models degrade noticeably on multi-file code syntax and edge cases, so we floor `code_generation` at `mid` (`Mistral Small 4`, `GPT-4o`, `Sonnet 5.5`) rather than recommending 8B models.
3. **Agentic / Multi-Step (`good_enough` -> `frontier`, `cheapest_that_works` -> `mid`):** Tool-calling errors compound across steps; therefore `good_enough` keeps `frontier` and `cheapest_that_works` floors at `mid`.
4. **Routing Split Assumption:** When routing is enabled, TokenSlash assumes **60% of requests** are routine/easy and can route to the provider's (or global) `small` tier while **40%** remain on the primary model. This is conservative for support bots (typically 70–80% routine FAQs) and documented transparently on the Results page.
