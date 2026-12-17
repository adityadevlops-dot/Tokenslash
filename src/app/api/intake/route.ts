import { NextResponse } from "next/server";
import { z } from "zod";
import {
  buildIntakeSystemPrompt,
  parsePlainEnglishFallback,
  validateAndNormalizeIntake,
} from "@/lib/intakeParser";

const RequestSchema = z.object({
  prompt: z.string().trim().min(3, "Please describe your workload in at least 3 characters.").max(4000),
});

async function callOpenAI(prompt: string): Promise<unknown> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_INTAKE_MODEL ?? "gpt-4o-mini",
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: buildIntakeSystemPrompt() },
        { role: "user", content: prompt },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`OpenAI intake request failed (${res.status})`);
  }

  const json = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = json.choices?.[0]?.message?.content;
  if (!content) throw new Error("Empty OpenAI response");
  return JSON.parse(content);
}

async function callGemini(prompt: string): Promise<unknown> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.GEMINI_INTAKE_MODEL ?? "gemini-2.0-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: buildIntakeSystemPrompt() }],
      },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`Gemini intake request failed (${res.status})`);
  }

  const json = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Empty Gemini response");
  return JSON.parse(text);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsedReq = RequestSchema.safeParse(body);
  if (!parsedReq.success) {
    return NextResponse.json(
      { ok: false, error: parsedReq.error.issues[0]?.message ?? "Invalid prompt." },
      { status: 400 }
    );
  }

  const { prompt } = parsedReq.data;

  // Try LLM intake if an API key is configured, always gated by strict Zod + catalog validation.
  if (process.env.OPENAI_API_KEY) {
    try {
      const raw = await callOpenAI(prompt);
      const validated = validateAndNormalizeIntake(raw);
      if (validated.ok) {
        return NextResponse.json({ ok: true, data: validated.payload, source: "openai" });
      }
    } catch {
      // Fall through to deterministic fallback below
    }
  } else if (process.env.GEMINI_API_KEY) {
    try {
      const raw = await callGemini(prompt);
      const validated = validateAndNormalizeIntake(raw);
      if (validated.ok) {
        return NextResponse.json({ ok: true, data: validated.payload, source: "gemini" });
      }
    } catch {
      // Fall through to deterministic fallback below
    }
  }

  const fallback = parsePlainEnglishFallback(prompt);
  return NextResponse.json({
    ok: true,
    data: fallback,
    source: "deterministic_fallback",
  });
}
