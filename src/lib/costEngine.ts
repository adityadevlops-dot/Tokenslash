import { MODELS, getModelById } from "@/data/models";
import type {
  ModelSpec,
  QualityRequirement,
  QualityTier,
  TaskType,
  WorkloadLine,
} from "@/types/workload";

export const ROUTING_EASY_SHARE = 0.6;
export const METERLINE_DISCOUNT = 0.2;
export const CACHE_HIT_RATE = 0.95;

const TIER_RANK: Record<QualityTier, number> = {
  small: 1,
  mid: 2,
  frontier: 3,
};

const TASK_MIN_TIER: Record<TaskType, Record<QualityRequirement, QualityTier>> = {
  chat: {
    must_stay_frontier: "frontier",
    good_enough: "mid",
    cheapest_that_works: "small",
  },
  classification: {
    must_stay_frontier: "frontier",
    good_enough: "small",
    cheapest_that_works: "small",
  },
  summarisation: {
    must_stay_frontier: "frontier",
    good_enough: "small",
    cheapest_that_works: "small",
  },
  code_generation: {
    must_stay_frontier: "frontier",
    good_enough: "mid",
    cheapest_that_works: "mid",
  },
  rag_qa: {
    must_stay_frontier: "frontier",
    good_enough: "mid",
    cheapest_that_works: "small",
  },
  agentic: {
    must_stay_frontier: "frontier",
    good_enough: "frontier",
    cheapest_that_works: "mid",
  },
};

export interface ModelOptionSummary {
  modelId: string;
  modelName: string;
  providerName: string;
  tier: QualityTier;
  monthlyCostAtList: number;
  tradeoffNote: string;
}

export interface LineCostResult {
  lineId: string;
  label: string;
  currentModel: ModelSpec;
  recommendedModel: ModelSpec;
  minimumRequiredTier: QualityTier;
  currentMonthlyCost: number;
  downgradeSavings: number;
  cachingSavings: number;
  batchSavings: number;
  routingSavings: number;
  meterlineSavings: number;
  optimizedMonthlyCostBeforeMeterline: number;
  optimizedMonthlyCostWithMeterline: number;
  totalMonthlySavings: number;
  reason: string;
  topThreeOptions: ModelOptionSummary[];
}

export interface WorkloadReport {
  lines: LineCostResult[];
  currentMonthlySpend: number;
  optimizedMonthlySpend: number;
  optimizedWithMeterlineSpend: number;
  monthlySavingsBeforeMeterline: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  leverBreakdown: {
    downgrade: number;
    caching: number;
    batch: number;
    routing: number;
    meterline: number;
  };
  isHighSavings: boolean;
  isAlreadyEfficient: boolean;
}

export function getMinimumRequiredTier(
  taskType: TaskType,
  qualityRequirement: QualityRequirement
): QualityTier {
  return TASK_MIN_TIER[taskType][qualityRequirement];
}

export function computeBaseMonthlyCost(model: ModelSpec, line: WorkloadLine): number {
  const inputM = (line.requestsPerMonth * line.avgInputTokens) / 1_000_000;
  const outputM = (line.requestsPerMonth * line.avgOutputTokens) / 1_000_000;
  return inputM * model.inputPer1M + outputM * model.outputPer1M;
}

function getEligibleModels(minTier: QualityTier): ModelSpec[] {
  const minRank = TIER_RANK[minTier];
  return MODELS.filter((m) => TIER_RANK[m.tier] >= minRank);
}

function computeCachingCostAndSavings(
  model: ModelSpec,
  line: WorkloadLine
): { costAfterCaching: number; cachingSavings: number } {
  const baseCost = computeBaseMonthlyCost(model, line);
  if (
    line.repeatedPrefixShare <= 0 ||
    model.cacheReadPer1M === null ||
    model.cacheWritePer1M === null
  ) {
    return { costAfterCaching: baseCost, cachingSavings: 0 };
  }

  const inputM = (line.requestsPerMonth * line.avgInputTokens) / 1_000_000;
  const outputM = (line.requestsPerMonth * line.avgOutputTokens) / 1_000_000;

  const prefixM = inputM * line.repeatedPrefixShare;
  const variableInputM = inputM - prefixM;

  const cachedPrefixCost =
    prefixM * (1 - CACHE_HIT_RATE) * model.cacheWritePer1M +
    prefixM * CACHE_HIT_RATE * model.cacheReadPer1M;

  const newCost = variableInputM * model.inputPer1M + cachedPrefixCost + outputM * model.outputPer1M;
  const savings = Math.max(0, baseCost - newCost);
  return { costAfterCaching: baseCost - savings, cachingSavings: savings };
}

export function analyzeWorkloadLine(line: WorkloadLine): LineCostResult {
  const currentModel = getModelById(line.modelId);
  if (!currentModel) {
    throw new Error(`Unknown modelId: ${line.modelId}`);
  }

  const minTier = getMinimumRequiredTier(line.taskType, line.qualityRequirement);
  const eligible = getEligibleModels(minTier);

  const ranked = eligible
    .map((m) => ({ model: m, cost: computeBaseMonthlyCost(m, line) }))
    .sort((a, b) => a.cost - b.cost);

  const currentBaseCost = computeBaseMonthlyCost(currentModel, line);

  // Step 1: Model Downgrade (only switch if strictly cheaper than current model)
  const cheapestEligible = ranked[0].model;
  const cheapestEligibleCost = ranked[0].cost;
  const shouldDowngrade =
    cheapestEligible.id !== currentModel.id && cheapestEligibleCost < currentBaseCost;

  const targetModel = shouldDowngrade ? cheapestEligible : currentModel;
  const costAfterDowngrade = shouldDowngrade ? cheapestEligibleCost : currentBaseCost;
  const downgradeSavings = Math.max(0, currentBaseCost - costAfterDowngrade);

  // Step 2: Prompt Caching (computed on targetModel, never on replaced model -> zero double-counting)
  const { costAfterCaching, cachingSavings } = computeCachingCostAndSavings(targetModel, line);

  // Step 3: Batch Pricing (applied to remaining post-caching spend on targetModel)
  const batchSavings =
    line.batchEligibleShare > 0
      ? costAfterCaching * line.batchEligibleShare * targetModel.batchDiscount
      : 0;
  const costAfterBatch = costAfterCaching - batchSavings;

  // Step 4: Routing (60% easy requests routed to cheapest small-tier model, only if targetModel is mid/frontier)
  let routingSavings = 0;
  if (TIER_RANK[targetModel.tier] > TIER_RANK.small) {
    const smallModels = MODELS.filter((m) => m.tier === "small")
      .map((m) => ({ model: m, cost: computeBaseMonthlyCost(m, line) }))
      .sort((a, b) => a.cost - b.cost);
    const cheapestSmall = smallModels[0];
    if (cheapestSmall && cheapestSmall.cost < costAfterBatch) {
      const routedCost =
        costAfterBatch * (1 - ROUTING_EASY_SHARE) +
        cheapestSmall.cost * ROUTING_EASY_SHARE;
      routingSavings = Math.max(0, costAfterBatch - routedCost);
    }
  }
  const optimizedBeforeMeterline = Math.max(0, costAfterBatch - routingSavings);

  // Step 5: Meterline Committed Capacity (flat 20% off optimized list spend)
  const meterlineSavings = optimizedBeforeMeterline * METERLINE_DISCOUNT;
  const optimizedWithMeterline = Math.max(0, optimizedBeforeMeterline - meterlineSavings);
  const totalMonthlySavings = Math.max(0, currentBaseCost - optimizedWithMeterline);

  const topThreeOptions: ModelOptionSummary[] = ranked.slice(0, 3).map((item) => ({
    modelId: item.model.id,
    modelName: item.model.name,
    providerName: item.model.providerName,
    tier: item.model.tier,
    monthlyCostAtList: round2(item.cost),
    tradeoffNote: item.model.tradeoffNote,
  }));

  const reasonParts: string[] = [];
  if (shouldDowngrade) {
    reasonParts.push(
      `Switch from ${currentModel.name} to ${targetModel.name} (${targetModel.tier} tier meets ${line.taskType} quality)`
    );
  } else {
    reasonParts.push(`Keep ${currentModel.name} as the baseline model`);
  }
  if (cachingSavings > 0.01) reasonParts.push("enable prompt caching on repeated prefix");
  if (batchSavings > 0.01) reasonParts.push("use 50% off Batch API for async share");
  if (routingSavings > 0.01) reasonParts.push("route 60% routine traffic to a small model");

  return {
    lineId: line.id,
    label: line.label,
    currentModel,
    recommendedModel: targetModel,
    minimumRequiredTier: minTier,
    currentMonthlyCost: round2(currentBaseCost),
    downgradeSavings: round2(downgradeSavings),
    cachingSavings: round2(cachingSavings),
    batchSavings: round2(batchSavings),
    routingSavings: round2(routingSavings),
    meterlineSavings: round2(meterlineSavings),
    optimizedMonthlyCostBeforeMeterline: round2(optimizedBeforeMeterline),
    optimizedMonthlyCostWithMeterline: round2(optimizedWithMeterline),
    totalMonthlySavings: round2(totalMonthlySavings),
    reason: reasonParts.join(", ") + ".",
    topThreeOptions,
  };
}

export function analyzeWorkload(lines: WorkloadLine[]): WorkloadReport {
  if (lines.length === 0) {
    throw new Error("At least one workload line is required.");
  }

  const results = lines.map(analyzeWorkloadLine);
  const currentMonthlySpend = round2(
    results.reduce((sum, r) => sum + r.currentMonthlyCost, 0)
  );
  const optimizedMonthlySpend = round2(
    results.reduce((sum, r) => sum + r.optimizedMonthlyCostBeforeMeterline, 0)
  );
  const optimizedWithMeterlineSpend = round2(
    results.reduce((sum, r) => sum + r.optimizedMonthlyCostWithMeterline, 0)
  );

  const downgrade = round2(results.reduce((s, r) => s + r.downgradeSavings, 0));
  const caching = round2(results.reduce((s, r) => s + r.cachingSavings, 0));
  const batch = round2(results.reduce((s, r) => s + r.batchSavings, 0));
  const routing = round2(results.reduce((s, r) => s + r.routingSavings, 0));
  const meterline = round2(results.reduce((s, r) => s + r.meterlineSavings, 0));

  const monthlySavingsBeforeMeterline = round2(
    Math.max(0, currentMonthlySpend - optimizedMonthlySpend)
  );
  const totalMonthlySavings = round2(
    Math.max(0, currentMonthlySpend - optimizedWithMeterlineSpend)
  );
  const totalAnnualSavings = round2(totalMonthlySavings * 12);

  return {
    lines: results,
    currentMonthlySpend,
    optimizedMonthlySpend,
    optimizedWithMeterlineSpend,
    monthlySavingsBeforeMeterline,
    totalMonthlySavings,
    totalAnnualSavings,
    leverBreakdown: {
      downgrade,
      caching,
      batch,
      routing,
      meterline,
    },
    isHighSavings: totalMonthlySavings >= 1000,
    isAlreadyEfficient: totalMonthlySavings < 50,
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
