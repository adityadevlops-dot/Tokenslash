import { describe, expect, it } from "vitest";
import {
  buildIntakeSystemPrompt,
  parsePlainEnglishFallback,
  validateAndNormalizeIntake,
} from "@/lib/intakeParser";
import { POST } from "@/app/api/intake/route";

describe("Plain-English Intake Parser & Validation", () => {
  it("builds a system prompt containing all catalog models and forbids cost math", () => {
    const prompt = buildIntakeSystemPrompt();
    expect(prompt).toContain("gpt-4.1");
    expect(prompt).toContain("claude-sonnet-5.5");
    expect(prompt).toContain("gemini-4-pro");
    expect(prompt).toContain("NEVER compute prices");
  });

  it("validates and canonicalizes provider to match catalog modelId", () => {
    const result = validateAndNormalizeIntake({
      lines: [
        {
          id: "l-1",
          label: "Support Chat",
          provider: "openai", // intentionally mismatched for claude-sonnet-5.5
          modelId: "claude-sonnet-5.5",
          requestsPerMonth: 50_000,
          avgInputTokens: 2000,
          avgOutputTokens: 400,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0.7,
          batchEligibleShare: 0,
        },
      ],
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.payload.lines[0].provider).toBe("anthropic");
    }
  });

  it("rejects unknown or hallucinated modelId values", () => {
    const result = validateAndNormalizeIntake({
      lines: [
        {
          id: "l-1",
          label: "Bad Model",
          provider: "openai",
          modelId: "gpt-99-ultra",
          requestsPerMonth: 10_000,
          avgInputTokens: 500,
          avgOutputTokens: 100,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0.2,
          batchEligibleShare: 0,
        },
      ],
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain("Unknown modelId");
    }
  });

  it("parses multi-workload plain English with requests, tokens, caching, and batch", () => {
    const parsed = parsePlainEnglishFallback(
      "200k/mo ticket classification on GPT-4o, 800 input tokens, 100 output tokens, 90% batch; 40k/mo RAG Q&A on GPT-4.1, 3000 input tokens, 70% repeated system prompt"
    );
    expect(parsed.lines).toHaveLength(2);
    expect(parsed.lines[0].modelId).toBe("gpt-4o");
    expect(parsed.lines[0].requestsPerMonth).toBe(200_000);
    expect(parsed.lines[0].taskType).toBe("classification");
    expect(parsed.lines[0].batchEligibleShare).toBeCloseTo(0.9, 2);

    expect(parsed.lines[1].modelId).toBe("gpt-4.1");
    expect(parsed.lines[1].requestsPerMonth).toBe(40_000);
    expect(parsed.lines[1].taskType).toBe("rag_qa");
    expect(parsed.lines[1].repeatedPrefixShare).toBeCloseTo(0.7, 2);
  });

  it("tracks inferredFields when input description omits details", () => {
    const parsed = parsePlainEnglishFallback("customer support chatbot");
    expect(parsed.lines).toHaveLength(1);
    expect(parsed.lines[0].inferredFields).toContain("requestsPerMonth");
    expect(parsed.lines[0].inferredFields).toContain("avgInputTokens");
    expect(parsed.lines[0].inferredFields).toContain("modelId");
  });

  it("POST /api/intake returns 400 on short/empty prompt and 200 on valid prompt", async () => {
    const badReq = new Request("http://localhost/api/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "" }),
    });
    const badRes = await POST(badReq);
    expect(badRes.status).toBe(400);

    const goodReq = new Request("http://localhost/api/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: "50k/mo customer support chat on Claude Sonnet 5.5, 2000 input tokens",
      }),
    });
    const goodRes = await POST(goodReq);
    expect(goodRes.status).toBe(200);
    const json = (await goodRes.json()) as {
      ok: boolean;
      data: { lines: Array<{ modelId: string; requestsPerMonth: number }> };
    };
    expect(json.ok).toBe(true);
    expect(json.data.lines[0].modelId).toBe("claude-sonnet-5.5");
    expect(json.data.lines[0].requestsPerMonth).toBe(50_000);
  });
});
