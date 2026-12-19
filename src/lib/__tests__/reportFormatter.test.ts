import { describe, expect, it } from "vitest";
import { analyzeWorkload } from "@/lib/costEngine";
import { buildMarkdownAuditReport, computeLeverShares } from "@/lib/reportFormatter";
import type { WorkloadLine } from "@/types/workload";

const sampleLines: WorkloadLine[] = [
  {
    id: "l1",
    label: "Support Chat",
    provider: "openai",
    modelId: "gpt-4.1",
    requestsPerMonth: 50_000,
    avgInputTokens: 2000,
    avgOutputTokens: 400,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.6,
    batchEligibleShare: 0.2,
  },
];

describe("Report Formatter", () => {
  it("computes 5 lever shares whose percentages sum near 100%", () => {
    const report = analyzeWorkload(sampleLines);
    const shares = computeLeverShares(report);
    expect(shares).toHaveLength(5);
    const pctSum = shares.reduce((sum, s) => sum + s.percentOfSavings, 0);
    expect(pctSum).toBeGreaterThan(99);
    expect(pctSum).toBeLessThanOrEqual(100.5);
  });

  it("handles zero-savings workloads without NaN percentages", () => {
    const report = analyzeWorkload([
      {
        id: "l-tiny",
        label: "Tiny Efficient Job",
        provider: "groq",
        modelId: "groq-gpt-oss-20b",
        requestsPerMonth: 100,
        avgInputTokens: 100,
        avgOutputTokens: 50,
        taskType: "classification",
        qualityRequirement: "cheapest_that_works",
        repeatedPrefixShare: 0,
        batchEligibleShare: 0,
      },
    ]);
    const shares = computeLeverShares({
      ...report,
      totalMonthlySavings: 0,
      leverBreakdown: { downgrade: 0, caching: 0, batch: 0, routing: 0, meterline: 0 },
    });
    for (const share of shares) {
      expect(share.percentOfSavings).toBe(0);
    }
  });

  it("renders a clean Markdown audit report with spend, levers, and workload summary", () => {
    const report = analyzeWorkload(sampleLines);
    const md = buildMarkdownAuditReport(report);
    expect(md).toContain("# TokenSlash Cost Audit Report");
    expect(md).toContain("Support Chat");
    expect(md).toContain("Model Downgrade");
    expect(md).toContain("Projected Annual Savings");
  });
});
