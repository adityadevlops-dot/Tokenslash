# Product Metrics (`METRICS.md`)

## North Star Metric
**Qualified Cost Audits Exported / Shared per Week** (audits with `>= $500/mo` identified savings where the user clicks **Copy Cost Audit (MD)**, **Export JSON**, or **Request Meterline Gateway**).  
*Why:* Unlike a daily SaaS tool, teams only audit their LLM bill a few times a year. A raw pageview or DAU metric is noise—exporting or sharing an audit proves the user trusted the math enough to take it to their CTO, CFO, or engineering team.

## 3 Input Metrics That Drive It
1. **Audit Completion Rate (`%` of visitors who generate a report):** Measures whether the plain-English intake and manual form get users to a live breakdown in under 60 seconds.
2. **Multi-Line & Parameter Refinement Rate (`%` of audits editing `>= 2` fields or adding a 2nd workload):** Indicates real production modeling rather than bouncing off the default demo state.
3. **High-Savings Qualification Rate (`%` of audits triggering `isHighSavings >= $1,000/mo`):** Tracks whether GTM channels are reaching teams with meaningful LLM spend rather than hobbyists.

## What We'd Instrument First
Emit privacy-safe anonymous events (no prompt text or raw PII) for four funnel steps: `intake_parsed` (with `source: openai | gemini | fallback`), `workload_edited`, `audit_exported` (with savings bucket `<$50`, `$50-$999`, `>=$1k`), and `meterline_cta_clicked`.

## What Number Would Make Us Change Direction
If **< 5% of completed high-savings (`>= $1,000/mo`) audits** result in an export or Meterline CTA click after 200+ real sessions, teams don't trust the savings numbers enough to share them—meaning we should pivot from a standalone calculator to a CLI/SDK log analyzer that reads real token usage from production logs instead of manual estimates.
