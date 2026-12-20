# Go-To-Market Plan (`GTM.md`)

## 1. Exact Target User
**VP of Engineering / Head of AI Platform** at a **Seed to Series B B2B SaaS or AI-native startup (15–120 employees)** running 2–5 production LLM features (support chat, RAG search, classification pipelines) spending **$3,000–$35,000/month** across OpenAI, Anthropic, and Google APIs without a dedicated FinOps team.

## 2. The Moment They Need TokenSlash
They just got hit with a surprise monthly OpenAI/Anthropic invoice—usually 2x–3x higher than projected after a feature launch or enterprise customer onboarding—and the CEO or CFO asked in Slack: *"Why did our AI bill jump $8k this month, and what can we cut without breaking quality?"* They immediately search Google/Reddit for *"reduce OpenAI API bill"*, *"Claude prompt caching savings calculator"*, or *"LLM cost optimization checklist"*.

## 3. Where They Spend Time Online
- **Communities & Discords:** Latent Space Discord, MLOps Community Slack, r/LocalLLaMA, r/LLMDevs, Hacker News (`Show HN` threads on LLM infra).
- **Newsletters & X/Twitter:** Latent Space, Simon Willison's Weblog, Pragmatic Engineer, AI Engineering X lists (Swyx, Hamel Husain, Chip Huyen).

## 4. First 100 Users in 30 Days ($0 Paid Budget)
1. **Days 1–7 (`Show HN` + Engineering Teardowns):** Launch with a concrete teardown post (*"Why 60% of your LLM bill is paying Frontier rates for Classification — and how sequential caching + routing fixes it without double-counting"*) on Hacker News, r/LLMDevs, and LinkedIn/X with an interactive pre-loaded example.
2. **Days 8–18 (Direct Founder/Eng-Lead Audits):** Offer free 3-minute async cost audits to 40 founders in YC/IIT/SaaS WhatsApp and Slack groups—run their plain-English stack through TokenSlash, send them the exported Markdown audit, and link the live tool.
3. **Days 19–30 (Open-Source Pricing & Calculator Embed):** Publish our verified 18-model JSON pricing table and `costEngine.ts` formulas as an open reference repo so devs bookmark and share it internally during sprint planning.

## 5. One Distribution Channel Only Meterline Can Use
**Meterline Gateway Shadow-Mode Integration:** Meterline already sits in the request path for existing gateway customers and prospects testing free-tier observability. After 7 days of passive header/token-count logging (without storing prompt text), Meterline can auto-generate a personalized **TokenSlash Savings Receipt** showing exact dollar waste from uncached prefixes, batchable cron jobs, and frontier-overkill routes—converting passive observers into paid Meterline routing customers.

## 6. What Good Week-1 Numbers Look Like
- **350+ unique visitors** from `Show HN` + LinkedIn/Slack shares
- **100+ completed cost audits** (`> 28%` visitor-to-audit completion)
- **25+ Markdown/JSON audit exports** shared internally with engineering/finance teams
- **5+ qualified Meterline gateway demo requests** from `>= $1,000/month` high-savings workloads
