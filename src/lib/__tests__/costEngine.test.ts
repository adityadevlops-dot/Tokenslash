import { describe, expect, it } from "vitest";
import { getModelById } from "@/data/models";
import { analyzeWorkload, analyzeWorkloadLine, computeBaseMonthlyCost } from "@/lib/costEngine";
import { IntakePayloadSchema, type WorkloadLine } from "@/types/workload";

const baseLine: WorkloadLine = {
  id: "line-1",
  label: "Support Bot",
  provider: "openai",
  modelId: "gpt-4.1",
  requestsPerMonth: 100_000,
  avgInputTokens: 2000,
  avgOutputTokens: 500,
  taskType: "chat",
  qualityRequirement: "good_enough",
  repeatedPrefixShare: 0.6,
  batchEligibleShare: 0,
};

describe("Deterministic Cost Engine", () => {
  it("computes exact current monthly spend from published per-token prices", () => {
    const gpt41 = getModelById("gpt-4.1")!;
    // 100k * 2000 = 200M input ($2/1M = $400); 100k * 500 = 50M output ($8/1M = $400) => $800
    expect(computeBaseMonthlyCost(gpt41, baseLine)).toBeCloseTo(800, 2);
  });

  it("downgrades expensive frontier model when good_enough allows mid/small tier", () => {
    const res = analyzeWorkloadLine(baseLine);
    expect(res.recommendedModel.id).not.toBe("gpt-4.1");
    expect(res.downgradeSavings).toBeGreaterThan(0);
    expect(res.optimizedMonthlyCostWithMeterline).toBeLessThan(res.currentMonthlyCost);
  });

  it("never double-counts caching + downgrade + batch + routing (sum of levers equals total savings)", () => {
    const line: WorkloadLine = {
      ...baseLine,
      provider: "anthropic",
      modelId: "claude-opus-5.5",
      taskType: "code_generation",
      qualityRequirement: "good_enough",
      repeatedPrefixShare: 0.5,
      batchEligibleShare: 0.4,
    };
    const res = analyzeWorkloadLine(line);
    const sumOfLevers =
      res.downgradeSavings +
      res.cachingSavings +
      res.batchSavings +
      res.routingSavings +
      res.meterlineSavings;
    expect(sumOfLevers).toBeCloseTo(res.totalMonthlySavings, 1);
    expect(res.totalMonthlySavings).toBeLessThan(res.currentMonthlyCost);
  });

  it("computes zero caching savings when repeatedPrefixShare is 0", () => {
    const line: WorkloadLine = {
      ...baseLine,
      provider: "groq",
      modelId: "groq-gpt-oss-120b",
      qualityRequirement: "must_stay_frontier",
      repeatedPrefixShare: 0,
      batchEligibleShare: 0,
    };
    const res = analyzeWorkloadLine(line);
    expect(res.cachingSavings).toBe(0);
  });

  it("sets routingSavings to 0 when target model is already small tier", () => {
    const line: WorkloadLine = {
      ...baseLine,
      provider: "groq",
      modelId: "groq-gpt-oss-20b",
      taskType: "classification",
      qualityRequirement: "cheapest_that_works",
      repeatedPrefixShare: 0,
      batchEligibleShare: 0,
    };
    const res = analyzeWorkloadLine(line);
    expect(res.recommendedModel.tier).toBe("small");
    expect(res.routingSavings).toBe(0);
  });

  it("applies 50% batch discount accurately on batchEligibleShare", () => {
    const line: WorkloadLine = {
      ...baseLine,
      provider: "groq",
      modelId: "groq-gpt-oss-120b",
      qualityRequirement: "must_stay_frontier",
      repeatedPrefixShare: 0,
      batchEligibleShare: 1.0,
    };
    const res = analyzeWorkloadLine(line);
    // No downgrade on cheapest frontier model, 100% batch at 50% off -> batchSavings is 50% of currentMonthlyCost
    expect(res.downgradeSavings).toBe(0);
    expect(res.batchSavings).toBeCloseTo(res.currentMonthlyCost * 0.5, 1);
  });

  it("flags high-savings workloads (>= $1,000/month) for Meterline CTA", () => {
    const bigLine: WorkloadLine = {
      ...baseLine,
      provider: "anthropic",
      modelId: "claude-opus-5.5",
      requestsPerMonth: 500_000,
    };
    const report = analyzeWorkload([bigLine]);
    expect(report.totalMonthlySavings).toBeGreaterThanOrEqual(1000);
    expect(report.isHighSavings).toBe(true);
    expect(report.isAlreadyEfficient).toBe(false);
  });

  it("flags low-savings workloads (< $50/month) honestly as already efficient", () => {
    const tinyLine: WorkloadLine = {
      ...baseLine,
      provider: "groq",
      modelId: "groq-gpt-oss-20b",
      requestsPerMonth: 5_000,
      avgInputTokens: 400,
      avgOutputTokens: 100,
      taskType: "classification",
      qualityRequirement: "cheapest_that_works",
      repeatedPrefixShare: 0,
      batchEligibleShare: 0,
    };
    const report = analyzeWorkload([tinyLine]);
    expect(report.totalMonthlySavings).toBeLessThan(50);
    expect(report.isAlreadyEfficient).toBe(true);
    expect(report.isHighSavings).toBe(false);
  });
});

describe("LLM Intake Schema Validation", () => {
  it("accepts valid structured LLM intake JSON output", () => {
    const valid = {
      lines: [
        {
          ...baseLine,
          inferredFields: ["avgInputTokens", "avgOutputTokens"],
        },
      ],
      assumptionsNote: "Inferred token lengths for support bot.",
    };
    const parsed = IntakePayloadSchema.safeParse(valid);
    expect(parsed.success).toBe(true);
  });

  it("rejects malformed LLM output with out-of-range or missing fields", () => {
    const invalid = {
      lines: [
        {
          ...baseLine,
          requestsPerMonth: -10,
          repeatedPrefixShare: 1.5,
        },
      ],
    };
    const parsed = IntakePayloadSchema.safeParse(invalid);
    expect(parsed.success).toBe(false);
  });
});
