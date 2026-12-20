# Unit Economics (`UNIT_ECONOMICS.md`)

## 1. Value of a Converted Customer to Meterline
TokenSlash targets teams spending **$3,000–$35,000/month** on LLM APIs (median qualified lead: **$8,000/month** spend).
- After model downgrade, caching, batching, and routing, the post-optimization baseline averages **~$3,200/month**.
- Meterline's 20% gateway compression saves the customer **$640/month** (`$7,680/year`).
- **Pricing & Margin Assumptions:** Meterline charges **$300/month** base platform fee + **15% of verified gateway savings** (~`$96/mo`) = **~$396/month ARPU** (`$4,752/year` ACV), while the customer still nets `+$544/month` (`$6,528/year`) in pure savings.
- At **80% SaaS gross margin** (proxy gateway infra cost ~20% of revenue) and **18-month average retention** (annualized churn ~30% or 2-year net-neutral with expansion), **Customer LTV = `$396 × 0.80 × 18 = $5,702`** (or **~$3,800** on a conservative 12-month horizon).

## 2. Customer Acquisition Cost (CAC) by GTM Channel
- **Organic Content / `Show HN` / Teardowns:** ~20 hours of founder/engineer time/month (`~$1,500` implicit cost) yielding ~150 audits and 3 customers = **~$500 CAC**.
- **Direct Founder/Eng-Lead Outbound Audits:** 15 mins/audit for 40 targets/month (`~$500` time cost) yielding 4 customers = **~$125 CAC**.
- **Meterline Shadow-Mode Receipt (Existing Free Users):** Near-zero marginal CAC (**~$40 CAC** in onboarding/sales-assist time).
- **Blended Target CAC:** **~$250–$400**, giving an **LTV:CAC ratio > 14:1** and **< 1.5 months CAC payback**.

## 3. Funnel Conversion Rates Required for Profitability
Assuming blended CAC = **$350** and Year-1 Gross Profit per Customer = **`$3,802`**:
- **Audit Report -> Booked Call:** `5%` (for high-savings `>= $1,000/mo` cohorts, target `12%`)
- **Booked Call -> Paying Customer:** `25%`
- **Overall Report -> Paying Customer:** `1.25%` (`1 in 80` completed reports)
- **Break-even math:** At `1.25%` conversion, 80 reports produce 1 customer (`$3,802` Year-1 gross profit vs `$350` CAC + `$50` infra/LLM intake cost across 80 reports = `$400` total acquisition cost -> **~9.5x return on acquisition spend**). Even at a pessimistic `0.5%` overall conversion (`1 in 200` reports), the funnel remains comfortably profitable.

## 4. Path to $1M ARR in 18 Months
`$1,000,000 ARR` at `$4,752 ACV` requires **~211 active paying customers** (or ~175 customers if average ACV grows to `$5,700` via usage expansion).
What must be true over 18 months:
1. **Top-of-Funnel Volume:** Scale from `100` reports/month (Month 1) to `1,200+` reports/month by Month 12 via SEO (*"OpenAI vs Claude cost calculator"*), GitHub pricing-tracker embeds, and weekly teardown posts (~14,000–16,000 total reports over 18 months).
2. **Consistent 1.5% Report-to-Paid Conversion:** Driven by the one-click **Copy Cost Audit (MD)** asset (champions use it to get CFO sign-off) and Meterline shadow-mode trials.
3. **Low Net Churn (< 2% monthly):** Once Meterline is wired as the team's LLM gateway/router, switching costs are high and token volume grows organically with the customer's own user growth (targeting `110%+` Net Dollar Retention).
