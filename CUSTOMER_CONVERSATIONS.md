# Customer Conversations (`CUSTOMER_CONVERSATIONS.md`)

---

## Conversation 1: Mayank Soni — Director, EduFutura Technologies Pvt. Ltd.
- **Company Stage:** Early-stage / Bootstrapped EdTech & Digital Services
- **Approximate Monthly LLM Spend:** ~$150–$250/month across team (Claude Pro seats across developers & leadership)
- **Notes (15-min conversation):**
  Mayank uses LLMs daily not just as a coding helper, but to remove the bottleneck between product ideas and execution. Instead of waiting on multiple engineers to scope an idea, he prototypes working micro-apps himself—deploying small internal tools on Vercel whenever a recurring workflow would otherwise require another paid SaaS subscription. He also uses LLMs to translate his rough product vision into clear technical specs for his engineering team. Every developer on his team is provided a paid Claude Pro setup.
- **Direct Quotes:**
  1. *"With LLMs, I have the creative liberty to build what's in my mind without depending on 10 coders first."*
  2. *"Earlier, building anything required knowing syntax; now it's about creativity and knowing how to steer the paths that open up."*
  3. *"Whenever we need a small internal tool instead of paying for a separate subscription, I just build a small site, deploy it on Vercel, and store it for whenever the team needs it."*
- **Most Surprising Thing He Said:** He treats LLMs as a **subscription-replacement engine**—building and hosting tiny single-purpose Vercel tools in-house rather than buying SaaS seats—and measures value by creative speed rather than lines of code.
- **What It Changed in TokenSlash:** Made us add a **"Zero-key plain-English intake + one-click Markdown audit"** so non-developer founders/directors like Mayank can describe their team's usage without knowing token counts and immediately share the audit with their engineers.

---

## Conversation 2: Neel — Founder & CEO, Forced (Stealth AI IDE Startup)
- **Company Stage:** Pre-seed / Unlisted Startup (10–15 person team building a mobile + cloud IDE + CLI + Magma model)
- **Approximate Monthly LLM Spend:** ~₹7–8 Lakh/month (~$8,500–$9,500/month) across Cursor Pro & LLM tokens
- **Notes (15-min conversation):**
  Coming originally from a finance and marketing background, Neel entered software development when AI coding tools matured—first building and selling a full Hiring & Requisition platform, and now leading a 10–15 person team building Forced (a Cursor/VS Code-style IDE across mobile, cloud, and CLI, alongside their Magma model). Their entire UI, logic, and architecture were built heavily via Cursor Pro, structured prompting, and deep codebase review, plus LLM assistance for model training research. Because he and his team run high-volume token workflows all day, monthly spend reaches ₹7–8 Lakh.
- **Direct Quotes:**
  1. *"I came from finance and marketing—AI let me turn ideas into real software, starting with a full hiring and requisition platform that a company still uses today."*
  2. *"Our job wasn't writing boilerplate; it was prompting cleanly, understanding the codebase deeply, and steering Cursor Pro to build Forced end-to-end."*
  3. *"Across a 10 to 15 person team using tokens heavily every day, our monthly Cursor and LLM spend hits seven to eight lakh rupees."*
- **Most Surprising Thing He Said:** A non-engineering founder can build and ship a multi-surface IDE + CLI product by treating **prompting + codebase comprehension** as the core engineering skill—while burning **~$9k/month** in tokens on a 10–15 person team.
- **What It Changed in TokenSlash:** Reinforced why our **`isHighSavings >= $1,000/month`** threshold matters—teams like Forced spending ~$9k/mo need **tiered routing (60% routine tasks to small models) + prompt caching** on repeated codebase prefixes, not just blanket downgrades that hurt complex IDE codegen.

---

## Conversation 3: Sundar Sir — Senior Software Developer (20+ yrs exp), Soezy India Pvt. Ltd.
- **Company Stage:** Established Pharmaceutical & Healthcare SaaS (Chennai)
- **Approximate Monthly LLM Spend:** ~$100–$200/month across team (Claude & LLM coding/API tools)
- **Notes (15-min conversation):**
  With 20 years in software engineering, Sundar leads Soezy's core software systems, originally built in Angular around 2012–13. Early on, managing junior developers meant spending huge amounts of time fixing regressions—including an incident where a developer accidentally pushed a live Google Maps API key to `main`. After adopting Claude and LLMs across his workflow, code review, automated testing, and refactoring became dramatically faster. Most notably, his small team rebuilt and migrated Soezy's legacy Angular application to React from scratch—fully tested and deployed to production—in roughly 40 days. Projects that once took 2–3 months now ship in half the time, shifting their hiring toward AI-fluent developers who understand product logic and can spot edge-case loopholes.
- **Direct Quotes:**
  1. *"Back in 2012–13 with Angular, I spent so much time fixing junior bugs—someone even exposed our Google Maps API key by pushing it straight to main."*
  2. *"We rebuilt the entire legacy Angular app into React from scratch, tested it, and deployed to production in about one month and ten days."*
  3. *"Projects that used to take two to three months now finish in half the time—we don't need extra boilerplate coders anymore, we need AI-fluent developers who can spot loopholes."*
- **Most Surprising Thing He Said:** The biggest ROI from LLMs for a 20-year veteran wasn't greenfield prototypes—it was **halving the timeline of a full production Angular-to-React rewrite (40 days)** while reducing headcount needs to smaller, product-aware AI teams.
- **What It Changed in TokenSlash:** Reinforced our focus on **strict API boundary hygiene and deterministic verification**—keeping secrets out of client code (`.env.example`), banning LLM math, and shipping a 21-test Vitest + GitHub Actions CI suite so small AI-assisted teams catch loopholes before production.
