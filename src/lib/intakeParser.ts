import { MODELS, getModelById } from "@/data/models";
import {
  IntakePayloadSchema,
  type IntakePayload,
  type QualityRequirement,
  type TaskType,
  type WorkloadLine,
} from "@/types/workload";

export type IntakeValidationResult =
  | { ok: true; payload: IntakePayload }
  | { ok: false; error: string };

export function buildIntakeSystemPrompt(): string {
  const catalog = MODELS.map(
    (m) => `- id: "${m.id}" | provider: "${m.provider}" | tier: "${m.tier}" | name: "${m.name}"`
  ).join("\n");

  return [
    "You are a strict workload extraction parser for TokenSlash.",
    "Your ONLY job is to convert a user's plain-English description of their LLM usage into structured JSON matching the schema below.",
    "NEVER compute prices, dollar amounts, or cost savings. NEVER invent model IDs outside the catalog.",
    "",
    "Allowed models (use exact id and provider):",
    catalog,
    "",
    "Allowed taskType values: chat, classification, summarisation, code_generation, rag_qa, agentic",
    "Allowed qualityRequirement values: must_stay_frontier, good_enough, cheapest_that_works",
    "",
    "Return ONLY valid JSON (no markdown fences) with this shape:",
    "{",
    '  "lines": [',
    "    {",
    '      "id": "line-1",',
    '      "label": "Short descriptive name",',
    '      "provider": "openai",',
    '      "modelId": "gpt-4o",',
    '      "requestsPerMonth": 50000,',
    '      "avgInputTokens": 1200,',
    '      "avgOutputTokens": 300,',
    '      "taskType": "chat",',
    '      "qualityRequirement": "good_enough",',
    '      "repeatedPrefixShare": 0.4,',
    '      "batchEligibleShare": 0.0,',
    '      "inferredFields": ["avgOutputTokens"]',
    "    }",
    "  ],",
    '  "assumptionsNote": "Brief note on any assumed numbers"',
    "}",
  ].join("\n");
}

/**
 * Validates raw parsed JSON from an LLM against IntakePayloadSchema and
 * verifies every modelId exists in our published catalog.
 */
export function validateAndNormalizeIntake(raw: unknown): IntakeValidationResult {
  const parsed = IntakePayloadSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return {
      ok: false,
      error: `Invalid workload schema at ${issue?.path.join(".") || "root"}: ${issue?.message ?? "validation failed"}`,
    };
  }

  const normalizedLines: WorkloadLine[] = [];
  for (const line of parsed.data.lines) {
    const spec = getModelById(line.modelId);
    if (!spec) {
      return {
        ok: false,
        error: `Unknown modelId "${line.modelId}". Must match one of the ${MODELS.length} catalog models.`,
      };
    }
    normalizedLines.push({
      ...line,
      // Canonicalize provider to match the catalog model spec
      provider: spec.provider,
    });
  }

  return {
    ok: true,
    payload: {
      lines: normalizedLines,
      assumptionsNote: parsed.data.assumptionsNote,
    },
  };
}

function parseCount(rawNum: string, suffix?: string): number {
  const clean = Number.parseFloat(rawNum.replace(/,/g, ""));
  if (!Number.isFinite(clean) || clean <= 0) return 0;
  const s = (suffix ?? "").toLowerCase();
  if (s === "m" || s === "million") return Math.round(clean * 1_000_000);
  if (s === "k" || s === "thousand") return Math.round(clean * 1_000);
  return Math.round(clean);
}

function detectModelId(segment: string): string {
  const lower = segment.toLowerCase();
  const patterns: Array<[RegExp, string]> = [
    [/gpt[-\s]?4\.1/, "gpt-4.1"],
    [/gpt[-\s]?4o[-\s]?mini/, "gpt-4o-mini"],
    [/gpt[-\s]?4o/, "gpt-4o"],
    [/claude[-\s]?(?:3\.7|4\.5|5\.5)?[-\s]?sonnet|claude[-\s]?sonnet/, "claude-sonnet-5.5"],
    [/claude[-\s]?(?:5\.5)?[-\s]?haiku|claude[-\s]?haiku/, "claude-haiku-5.5"],
    [/claude[-\s]?(?:5\.5)?[-\s]?opus|claude[-\s]?opus/, "claude-opus-5.5"],
    [/gemini[-\s]?(?:4|2\.5)[-\s]?pro|gemini\s+pro/, "gemini-4-pro"],
    [/gemini[-\s]?3\.1[-\s]?flash[-\s]?lite|gemini\s+flash\s*lite/, "gemini-3.1-flash-lite"],
    [/gemini[-\s]?(?:3\.8|2\.5|2\.0)?[-\s]?flash|gemini\s+flash/, "gemini-3.8-flash"],
    [/deepseek[-\s]?(?:pro|r1)/, "deepseek-pro"],
    [/deepseek.*offpeak/, "deepseek-v4.1-offpeak"],
    [/deepseek/, "deepseek-v4.1-flash"],
    [/mistral[-\s]?large/, "mistral-large"],
    [/mistral[-\s]?small/, "mistral-small-4"],
    [/ministral/, "ministral-8b"],
    [/groq.*120b|gpt[-\s]?oss[-\s]?120b/, "groq-gpt-oss-120b"],
    [/groq.*20b|gpt[-\s]?oss[-\s]?20b/, "groq-gpt-oss-20b"],
    [/llama/, "groq-llama-3.3-70b"],
  ];

  for (const [regex, id] of patterns) {
    if (regex.test(lower)) return id;
  }
  return "gpt-4o";
}

function detectTaskType(segment: string): { taskType: TaskType; inferred: boolean } {
  const lower = segment.toLowerCase();
  if (/classif|triage|routing|label|moderation|intent/.test(lower)) {
    return { taskType: "classification", inferred: false };
  }
  if (/summar|digest|brief|recap/.test(lower)) {
    return { taskType: "summarisation", inferred: false };
  }
  if (/code|coding|review|refactor|sql|debug/.test(lower)) {
    return { taskType: "code_generation", inferred: false };
  }
  if (/rag|q&a|qa|retriev|search|knowledge|doc/.test(lower)) {
    return { taskType: "rag_qa", inferred: false };
  }
  if (/agent|workflow|tool|autonomous|multi[-\s]?step/.test(lower)) {
    return { taskType: "agentic", inferred: false };
  }
  if (/chat|support|bot|assistant|conversation/.test(lower)) {
    return { taskType: "chat", inferred: false };
  }
  return { taskType: "chat", inferred: true };
}

function detectQuality(segment: string): { quality: QualityRequirement; inferred: boolean } {
  const lower = segment.toLowerCase();
  if (/must\s*stay\s*frontier|strict|highest\s*quality|critical|no\s*downgrade/.test(lower)) {
    return { quality: "must_stay_frontier", inferred: false };
  }
  if (/cheapest|lowest\s*cost|budget|fast\s*and\s*cheap/.test(lower)) {
    return { quality: "cheapest_that_works", inferred: false };
  }
  if (/good\s*enough|balanced|reasonable/.test(lower)) {
    return { quality: "good_enough", inferred: false };
  }
  return { quality: "good_enough", inferred: true };
}

/**
 * Deterministic rule-based parser used when no external LLM API key is
 * configured or as a resilient fallback. Never computes dollar costs.
 */
export function parsePlainEnglishFallback(prompt: string): IntakePayload {
  const segments = prompt
    .split(/\n+|;\s*|\s+\+\s+|\s+and\s+(?=\d)/i)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .slice(0, 10);

  const effectiveSegments = segments.length > 0 ? segments : [prompt.trim()];

  const lines: WorkloadLine[] = effectiveSegments.map((seg, idx) => {
    const inferredFields: string[] = [];
    const modelId = detectModelId(seg);
    const spec = getModelById(modelId) ?? MODELS[0];
    if (!new RegExp(spec.id.replace(/[-.]/g, ".?"), "i").test(seg) && !/gpt|claude|gemini|deepseek|mistral|llama|groq/i.test(seg)) {
      inferredFields.push("modelId");
    }

    // Requests per month
    let requestsPerMonth = 50_000;
    const reqMatch = seg.match(
      /(\d[\d,.]*)\s*(m|million|k|thousand)?\s*(?:req(?:uests)?|calls|msgs|messages|tickets|queries)?\s*(?:\/|\s*per\s*)?\s*(?:mo(?:nth)?|day|daily)?/i
    );
    if (reqMatch && !/token/i.test(reqMatch[0])) {
      const val = parseCount(reqMatch[1], reqMatch[2]);
      if (val > 0) {
        const isDaily = /day|daily/i.test(reqMatch[0]);
        requestsPerMonth = Math.min(1_000_000_000, isDaily ? val * 30 : val);
      } else {
        inferredFields.push("requestsPerMonth");
      }
    } else {
      inferredFields.push("requestsPerMonth");
    }

    // Input & output tokens
    let avgInputTokens = 1200;
    let avgOutputTokens = 300;
    const inMatch = seg.match(/(\d[\d,.]*)\s*(k)?\s*(?:in(?:put)?|prompt)\s*(?:tokens?)?/i);
    if (inMatch) {
      avgInputTokens = Math.min(2_000_000, Math.max(50, parseCount(inMatch[1], inMatch[2])));
    } else {
      inferredFields.push("avgInputTokens");
    }

    const outMatch = seg.match(/(\d[\d,.]*)\s*(k)?\s*(?:out(?:put)?|completion)\s*(?:tokens?)?/i);
    if (outMatch) {
      avgOutputTokens = Math.min(500_000, Math.max(20, parseCount(outMatch[1], outMatch[2])));
    } else {
      inferredFields.push("avgOutputTokens");
    }

    // Repeated prefix & batch shares
    let repeatedPrefixShare = 0.3;
    const cacheMatch = seg.match(/(\d{1,2})\s*%\s*(?:repeated|cached?|system\s*prompt|prefix)/i);
    if (cacheMatch) {
      repeatedPrefixShare = Math.min(0.95, Number.parseInt(cacheMatch[1], 10) / 100);
    } else if (/system\s*prompt|cached?|repeated|rag/i.test(seg)) {
      repeatedPrefixShare = 0.6;
      inferredFields.push("repeatedPrefixShare");
    } else {
      inferredFields.push("repeatedPrefixShare");
    }

    let batchEligibleShare = 0;
    const batchMatch = seg.match(/(\d{1,3})\s*%\s*(?:batch|async|offline|nightly)/i);
    if (batchMatch) {
      batchEligibleShare = Math.min(1, Number.parseInt(batchMatch[1], 10) / 100);
    } else if (/nightly|batch|async|offline|digest/i.test(seg)) {
      batchEligibleShare = 0.8;
      inferredFields.push("batchEligibleShare");
    } else {
      inferredFields.push("batchEligibleShare");
    }

    const { taskType, inferred: taskInferred } = detectTaskType(seg);
    if (taskInferred) inferredFields.push("taskType");

    const { quality, inferred: qualInferred } = detectQuality(seg);
    if (qualInferred) inferredFields.push("qualityRequirement");

    const cleanLabel = seg.replace(/\s+/g, " ").slice(0, 48).trim() || `Workload ${idx + 1}`;

    return {
      id: `intake-${Date.now()}-${idx + 1}`,
      label: cleanLabel,
      provider: spec.provider,
      modelId: spec.id,
      requestsPerMonth,
      avgInputTokens,
      avgOutputTokens,
      taskType,
      qualityRequirement: quality,
      repeatedPrefixShare,
      batchEligibleShare,
      inferredFields,
    };
  });

  return {
    lines,
    assumptionsNote:
      "Parsed using deterministic rule-based extraction. Highlighted fields were inferred and can be adjusted below before reviewing the deterministic savings.",
  };
}
