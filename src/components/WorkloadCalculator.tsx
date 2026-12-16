"use client";

import { useEffect, useMemo, useState } from "react";
import { MODELS, PROVIDERS, getModelsByProvider } from "@/data/models";
import { analyzeWorkload } from "@/lib/costEngine";
import type {
  ProviderId,
  QualityRequirement,
  TaskType,
  WorkloadLine,
} from "@/types/workload";

const STORAGE_KEY = "tokenslash:workload:v1";

const DEFAULT_LINES: WorkloadLine[] = [
  {
    id: "line-1",
    label: "Customer Support Bot",
    provider: "openai",
    modelId: "gpt-4.1",
    requestsPerMonth: 40_000,
    avgInputTokens: 2500,
    avgOutputTokens: 450,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.65,
    batchEligibleShare: 0,
  },
  {
    id: "line-2",
    label: "Nightly Ticket Tagging",
    provider: "anthropic",
    modelId: "claude-sonnet-5.5",
    requestsPerMonth: 200_000,
    avgInputTokens: 800,
    avgOutputTokens: 120,
    taskType: "classification",
    qualityRequirement: "cheapest_that_works",
    repeatedPrefixShare: 0.4,
    batchEligibleShare: 0.9,
  },
];

const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat / Assistant",
  classification: "Classification / Extraction",
  summarisation: "Summarisation",
  code_generation: "Code Generation",
  rag_qa: "RAG / Q&A",
  agentic: "Agentic / Multi-step",
};

const QUALITY_LABELS: Record<QualityRequirement, string> = {
  must_stay_frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest_that_works: "Cheapest that works",
};

function formatUsd(val: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(val);
}

export default function WorkloadCalculator() {
  const [lines, setLines] = useState<WorkloadLine[]>(DEFAULT_LINES);
  const [hydrated, setHydrated] = useState(false);

  // Restore persisted form state across page reloads
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as WorkloadLine[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setLines(parsed);
          }
        }
      } catch {
        // Ignore malformed localStorage
      } finally {
        setHydrated(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Ignore storage quota errors
    }
  }, [lines, hydrated]);

  const report = useMemo(() => {
    try {
      return analyzeWorkload(lines);
    } catch {
      return null;
    }
  }, [lines]);

  function updateLine(id: string, patch: Partial<WorkloadLine>) {
    setLines((prev) =>
      prev.map((line) => {
        if (line.id !== id) return line;
        const next = { ...line, ...patch };
        if (patch.provider && patch.provider !== line.provider) {
          const providerModels = getModelsByProvider(patch.provider);
          next.modelId = providerModels[0]?.id ?? MODELS[0].id;
        }
        return next;
      })
    );
  }

  function addLine() {
    const newId = `line-${Date.now()}`;
    setLines((prev) => [
      ...prev,
      {
        id: newId,
        label: `Workload ${prev.length + 1}`,
        provider: "openai",
        modelId: "gpt-4o",
        requestsPerMonth: 25_000,
        avgInputTokens: 1200,
        avgOutputTokens: 300,
        taskType: "rag_qa",
        qualityRequirement: "good_enough",
        repeatedPrefixShare: 0.3,
        batchEligibleShare: 0.2,
      },
    ]);
  }

  function removeLine(id: string) {
    setLines((prev) => (prev.length > 1 ? prev.filter((l) => l.id !== id) : prev));
  }

  function resetDemo() {
    setLines(DEFAULT_LINES);
  }

  return (
    <div className="space-y-10">
      {/* Workload Input Form */}
      <section aria-labelledby="workload-heading" className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="workload-heading" className="text-xl font-semibold text-white">
              1. Describe Your LLM Workload
            </h2>
            <p className="text-sm text-slate-400">
              Supports 18 models across 6 providers. Changes persist automatically across reloads.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={resetDemo}
              className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              Reset Example
            </button>
            <button
              type="button"
              onClick={addLine}
              className="rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400"
            >
              + Add Workload Line
            </button>
          </div>
        </div>

        <div className="space-y-6">
          {lines.map((line, idx) => {
            const providerModels = getModelsByProvider(line.provider);
            return (
              <div
                key={line.id}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-5"
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs text-sky-400">
                      #{idx + 1}
                    </span>
                    <input
                      aria-label={`Workload ${idx + 1} label`}
                      type="text"
                      value={line.label}
                      onChange={(e) => updateLine(line.id, { label: e.target.value })}
                      className="rounded-md border border-slate-800 bg-slate-900 px-3 py-1.5 text-sm font-medium text-white focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  {lines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLine(line.id)}
                      className="text-xs font-medium text-rose-400 hover:text-rose-300"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="block text-xs text-slate-400">
                    Provider
                    <select
                      value={line.provider}
                      onChange={(e) =>
                        updateLine(line.id, { provider: e.target.value as ProviderId })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white"
                    >
                      {(Object.keys(PROVIDERS) as ProviderId[]).map((p) => (
                        <option key={p} value={p}>
                          {PROVIDERS[p].name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs text-slate-400">
                    Current Model
                    <select
                      value={line.modelId}
                      onChange={(e) => updateLine(line.id, { modelId: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white"
                    >
                      {providerModels.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} (${m.inputPer1M}/{m.outputPer1M} per 1M)
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs text-slate-400">
                    Requests / Month
                    <input
                      type="number"
                      min={1}
                      value={line.requestsPerMonth}
                      onChange={(e) =>
                        updateLine(line.id, {
                          requestsPerMonth: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white"
                    />
                  </label>

                  <label className="block text-xs text-slate-400">
                    Task Type
                    <select
                      value={line.taskType}
                      onChange={(e) =>
                        updateLine(line.id, { taskType: e.target.value as TaskType })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white"
                    >
                      {(Object.keys(TASK_LABELS) as TaskType[]).map((t) => (
                        <option key={t} value={t}>
                          {TASK_LABELS[t]}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs text-slate-400">
                    Avg Input Tokens / Req
                    <input
                      type="number"
                      min={1}
                      value={line.avgInputTokens}
                      onChange={(e) =>
                        updateLine(line.id, {
                          avgInputTokens: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white"
                    />
                  </label>

                  <label className="block text-xs text-slate-400">
                    Avg Output Tokens / Req
                    <input
                      type="number"
                      min={1}
                      value={line.avgOutputTokens}
                      onChange={(e) =>
                        updateLine(line.id, {
                          avgOutputTokens: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white"
                    />
                  </label>

                  <label className="block text-xs text-slate-400">
                    Quality Requirement
                    <select
                      value={line.qualityRequirement}
                      onChange={(e) =>
                        updateLine(line.id, {
                          qualityRequirement: e.target.value as QualityRequirement,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white"
                    >
                      {(Object.keys(QUALITY_LABELS) as QualityRequirement[]).map((q) => (
                        <option key={q} value={q}>
                          {QUALITY_LABELS[q]}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="block text-xs text-slate-400">
                      Repeated Prefix (%)
                      <input
                        type="number"
                        min={0}
                        max={95}
                        value={Math.round(line.repeatedPrefixShare * 100)}
                        onChange={(e) =>
                          updateLine(line.id, {
                            repeatedPrefixShare: Math.min(
                              0.95,
                              Math.max(0, (Number(e.target.value) || 0) / 100)
                            ),
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white"
                      />
                    </label>
                    <label className="block text-xs text-slate-400">
                      Batch Eligible (%)
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={Math.round(line.batchEligibleShare * 100)}
                        onChange={(e) =>
                          updateLine(line.id, {
                            batchEligibleShare: Math.min(
                              1,
                              Math.max(0, (Number(e.target.value) || 0) / 100)
                            ),
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white"
                      />
                    </label>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Deterministic Cost Breakdown */}
      {report && (
        <section aria-labelledby="results-heading" className="space-y-6">
          <h2 id="results-heading" className="text-xl font-semibold text-white">
            2. Deterministic Cost Breakdown
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Current Monthly Spend
              </p>
              <p className="mt-2 font-mono text-3xl font-bold text-white">
                {formatUsd(report.currentMonthlySpend)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Optimized Monthly (with Meterline)
              </p>
              <p className="mt-2 font-mono text-3xl font-bold text-emerald-400">
                {formatUsd(report.optimizedWithMeterlineSpend)}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {formatUsd(report.optimizedMonthlySpend)} before Meterline 20% discount
              </p>
            </div>
            <div className="rounded-xl border border-sky-500/40 bg-sky-950/30 p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-sky-300">
                Potential Annual Savings
              </p>
              <p className="mt-2 font-mono text-3xl font-bold text-sky-300">
                {formatUsd(report.totalAnnualSavings)}
              </p>
              <p className="mt-1 text-xs text-slate-300">
                {formatUsd(report.totalMonthlySavings)} / month saved
              </p>
            </div>
          </div>

          {report.isHighSavings && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-5">
              <p className="text-sm font-semibold text-emerald-300">
                High-Savings Opportunity ({formatUsd(report.totalMonthlySavings)}/mo)
              </p>
              <p className="mt-1 text-sm text-slate-300">
                Meterline&apos;s committed capacity and automated routing gateway can lock in your{" "}
                {formatUsd(report.leverBreakdown.meterline)}/mo additional discount automatically.
              </p>
            </div>
          )}

          {report.isAlreadyEfficient && (
            <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
              <p className="text-sm font-semibold text-slate-200">
                Your stack is already cost-efficient (under $50/month in savings).
              </p>
              <p className="mt-1 text-sm text-slate-400">
                We won&apos;t invent fake savings. Check back when provider prices drop or your request volume scales.
              </p>
            </div>
          )}

          {/* Per-Line Breakdown */}
          <div className="space-y-4">
            {report.lines.map((item) => (
              <div
                key={item.lineId}
                className="rounded-xl border border-slate-800 bg-slate-900/60 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-white">{item.label}</h3>
                    <p className="text-xs text-slate-400">
                      {item.currentModel.name} ({formatUsd(item.currentMonthlyCost)}/mo) &rarr;{" "}
                      <span className="text-emerald-400">{item.recommendedModel.name}</span> (
                      {formatUsd(item.optimizedMonthlyCostWithMeterline)}/mo)
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-xs font-semibold text-emerald-300">
                    Save {formatUsd(item.totalMonthlySavings)}/mo
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-300">{item.reason}</p>

                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {item.topThreeOptions.map((opt) => (
                    <div
                      key={opt.modelId}
                      className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between font-medium text-white">
                        <span>{opt.modelName}</span>
                        <span className="font-mono text-sky-400">
                          {formatUsd(opt.monthlyCostAtList)}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-400">
                        {opt.providerName} · {opt.tier} tier
                      </p>
                      <p className="mt-1 text-slate-400">{opt.tradeoffNote}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
