import { z } from "zod";

export const ProviderIdSchema = z.enum([
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "groq",
]);

export type ProviderId = z.infer<typeof ProviderIdSchema>;

export const QualityTierSchema = z.enum(["frontier", "mid", "small"]);
export type QualityTier = z.infer<typeof QualityTierSchema>;

export const TaskTypeSchema = z.enum([
  "chat",
  "classification",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic",
]);
export type TaskType = z.infer<typeof TaskTypeSchema>;

export const QualityRequirementSchema = z.enum([
  "must_stay_frontier",
  "good_enough",
  "cheapest_that_works",
]);
export type QualityRequirement = z.infer<typeof QualityRequirementSchema>;

export interface ModelSpec {
  id: string;
  provider: ProviderId;
  providerName: string;
  name: string;
  tier: QualityTier;
  /** USD per 1M input tokens */
  inputPer1M: number;
  /** USD per 1M output tokens */
  outputPer1M: number;
  /** USD per 1M cached write tokens (null if caching unsupported) */
  cacheWritePer1M: number | null;
  /** USD per 1M cached read tokens (null if caching unsupported) */
  cacheReadPer1M: number | null;
  /** Batch discount fraction (e.g. 0.5 means 50% off standard input & output) */
  batchDiscount: number;
  contextWindow: number;
  pricingUrl: string;
  tradeoffNote: string;
}

export const WorkloadLineSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(120),
  provider: ProviderIdSchema,
  modelId: z.string().min(1),
  requestsPerMonth: z.number().int().min(1).max(1_000_000_000),
  avgInputTokens: z.number().int().min(1).max(2_000_000),
  avgOutputTokens: z.number().int().min(1).max(500_000),
  taskType: TaskTypeSchema,
  qualityRequirement: QualityRequirementSchema,
  /** Fraction 0..1 of input tokens that are a repeated prefix */
  repeatedPrefixShare: z.number().min(0).max(0.95),
  /** Fraction 0..1 of requests that can tolerate up to 24h batch latency */
  batchEligibleShare: z.number().min(0).max(1),
  /** Optional list of field names inferred by AI intake */
  inferredFields: z.array(z.string()).optional(),
});

export type WorkloadLine = z.infer<typeof WorkloadLineSchema>;

export const IntakePayloadSchema = z.object({
  lines: z.array(WorkloadLineSchema).min(1).max(10),
  assumptionsNote: z.string().max(400).optional(),
});

export type IntakePayload = z.infer<typeof IntakePayloadSchema>;
