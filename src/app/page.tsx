import WorkloadCalculator from "@/components/WorkloadCalculator";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917]">
      <header className="border-b border-[#E5DEC9] bg-[#FAF8F5]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="rounded-md bg-[#EA580C] px-2.5 py-1 font-mono text-xs font-bold tracking-wider text-white">
              TS
            </span>
            <span className="font-display text-2xl tracking-tight text-[#1C1917]">
              TokenSlash
            </span>
            <span className="hidden text-xs font-medium text-[#78716C] sm:inline">
              by Meterline
            </span>
          </div>
          <span className="rounded-full border border-[#E5DEC9] bg-white px-3.5 py-1 text-xs font-medium text-[#57534E]">
            Free · No Login Required
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-10 max-w-3xl">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#C2410C]">
            Deterministic LLM FinOps Audit
          </p>
          <h1 className="font-display text-4xl leading-tight tracking-tight text-[#1C1917] sm:text-5xl">
            Stop overpaying for frontier LLM tokens.
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#57534E]">
            Break down your monthly AI API spend across 6 providers and 18 models. See exact,
            non-overlapping savings from model downgrades, prompt caching, batch pricing, tiered
            routing, and Meterline capacity.
          </p>
        </div>

        <WorkloadCalculator />
      </main>
    </div>
  );
}
