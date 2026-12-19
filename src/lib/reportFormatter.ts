import type { WorkloadReport as EngineReport } from "@/lib/costEngine";

export type WorkloadReport = EngineReport;

export interface LeverShare {
  key: "downgrade" | "caching" | "batch" | "routing" | "meterline";
  label: string;
  amount: number;
  percentOfSavings: number;
}

export function computeLeverShares(report: EngineReport): LeverShare[] {
  const total = report.totalMonthlySavings;
  const items: Array<{ key: LeverShare["key"]; label: string; amount: number }> = [
    { key: "downgrade", label: "Model Downgrade", amount: report.leverBreakdown.downgrade },
    { key: "caching", label: "Prompt Caching", amount: report.leverBreakdown.caching },
    { key: "batch", label: "Batch API (50% off)", amount: report.leverBreakdown.batch },
    { key: "routing", label: "Tiered Routing (60% easy)", amount: report.leverBreakdown.routing },
    { key: "meterline", label: "Meterline Gateway (20%)", amount: report.leverBreakdown.meterline },
  ];

  return items.map((item) => ({
    ...item,
    percentOfSavings: total > 0 ? Math.round((item.amount / total) * 1000) / 10 : 0,
  }));
}

function usd(n: number): string {
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function buildMarkdownAuditReport(report: EngineReport): string {
  const shares = computeLeverShares(report);
  const lines = [
    "# TokenSlash Cost Audit Report",
    "",
    `- **Current Monthly Spend:** ${usd(report.currentMonthlySpend)}`,
    `- **Optimized Monthly (before Meterline):** ${usd(report.optimizedMonthlySpend)}`,
    `- **Optimized Monthly (with Meterline):** ${usd(report.optimizedWithMeterlineSpend)}`,
    `- **Total Monthly Savings:** ${usd(report.totalMonthlySavings)}`,
    `- **Projected Annual Savings:** ${usd(report.totalAnnualSavings)}`,
    "",
    "## Savings by Optimization Lever (Sequential, No Double-Counting)",
    ...shares.map(
      (s) => `- **${s.label}:** ${usd(s.amount)}/mo (${s.percentOfSavings}% of total savings)`
    ),
    "",
    "## Workload Breakdown",
    ...report.lines.map(
      (l) =>
        `- **${l.label}:** ${l.currentModel.name} (${usd(l.currentMonthlyCost)}/mo) -> ${l.recommendedModel.name} (${usd(l.optimizedMonthlyCostWithMeterline)}/mo) | Save ${usd(l.totalMonthlySavings)}/mo`
    ),
  ];

  return lines.join("\n");
}
