export function KpiCard({
  label,
  value,
  helper,
  badge
}: {
  label: string;
  value: string;
  helper: string;
  badge?: string;
}) {
  return (
    <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-panel">
      <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate">
        {label}
      </p>
      <div className="mt-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-3xl font-semibold text-ink">{value}</p>
          <p className="mt-2 text-sm text-slate">{helper}</p>
        </div>
        {badge ? (
          <span className="rounded-full bg-accentSoft px-3 py-1 text-sm font-semibold text-accent">
            {badge}
          </span>
        ) : null}
      </div>
    </article>
  );
}
