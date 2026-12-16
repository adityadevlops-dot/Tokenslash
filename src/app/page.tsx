import WorkloadCalculator from "@/components/WorkloadCalculator";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-sky-500 px-2 py-1 font-mono text-xs font-bold text-slate-950">
              TS
            </span>
            <span className="text-lg font-bold tracking-tight text-white">TokenSlash</span>
            <span className="hidden text-xs text-slate-400 sm:inline">
              by Meterline
            </span>
          </div>
          <span className="rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-xs text-slate-300">
            Free · No Login Required
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-10 max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Stop overpaying for frontier LLM tokens.
          </h1>
          <p className="mt-3 text-base text-slate-300">
            Break down your monthly AI API spend across 6 providers and see exactly how much you save
            with model downgrades, prompt caching, batch pricing, routing, and Meterline committed capacity.
          </p>
        </div>

        <WorkloadCalculator />
      </main>
    </div>
  );
}
