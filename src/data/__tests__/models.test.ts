import { describe, expect, it } from "vitest";
import { MODELS, PROVIDERS } from "@/data/models";
import type { ProviderId, QualityTier } from "@/types/workload";

describe("Model Catalog", () => {
  it("includes all six required providers with frontier, mid, and small models each", () => {
    const providerIds = Object.keys(PROVIDERS) as ProviderId[];
    expect(providerIds).toHaveLength(6);

    const tiers: QualityTier[] = ["frontier", "mid", "small"];
    for (const provider of providerIds) {
      const providerModels = MODELS.filter((m) => m.provider === provider);
      for (const tier of tiers) {
        expect(providerModels.some((m) => m.tier === tier)).toBe(true);
      }
    }
  });

  it("has positive input/output pricing and valid pricing URLs for every model", () => {
    for (const model of MODELS) {
      expect(model.inputPer1M).toBeGreaterThan(0);
      expect(model.outputPer1M).toBeGreaterThan(0);
      expect(model.batchDiscount).toBeGreaterThanOrEqual(0);
      expect(model.batchDiscount).toBeLessThanOrEqual(0.9);
      expect(model.pricingUrl.startsWith("https://")).toBe(true);
    }
  });
});
