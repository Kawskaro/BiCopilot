import type { InsightSummary } from "@/types/credit-card";

export function ExecutiveSummaryCard({
  summary
}: {
  summary: InsightSummary;
}) {
  return (
    <div className="space-y-4 rounded-3xl bg-slate-50 p-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Headline
        </p>
        <p className="mt-2 text-lg font-semibold text-ink">{summary.headline}</p>
      </div>
      <p className="text-sm leading-6 text-slate">{summary.overview}</p>
      <div>
        <p className="text-sm font-semibold text-ink">Hallazgos clave</p>
        <ul className="mt-2 space-y-2 text-sm leading-6 text-slate">
          {summary.findings.map((finding) => (
            <li key={finding} className="rounded-2xl bg-white px-3 py-2">
              {finding}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="text-sm font-semibold text-ink">Alertas</p>
        <ul className="mt-2 space-y-2 text-sm leading-6 text-slate">
          {summary.alerts.map((alert) => (
            <li key={alert} className="rounded-2xl bg-white px-3 py-2">
              {alert}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="text-sm font-semibold text-ink">Recomendaciones</p>
        <ul className="mt-2 space-y-2 text-sm leading-6 text-slate">
          {summary.recommendations.map((recommendation) => (
            <li
              key={recommendation}
              className="rounded-2xl border border-slate-200 bg-white px-3 py-2"
            >
              {recommendation}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
