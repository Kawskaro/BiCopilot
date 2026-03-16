import { formatCurrency, formatInteger } from "@/lib/format";
import type { CardMovement } from "@/types/credit-card";

export function SummaryTable({ rows }: { rows: CardMovement[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-separate border-spacing-y-3">
        <thead>
          <tr className="text-left text-xs uppercase tracking-[0.16em] text-slate">
            <th className="px-3 py-2">Fecha</th>
            <th className="px-3 py-2">Comercio</th>
            <th className="px-3 py-2">Tipo</th>
            <th className="px-3 py-2">Categoria</th>
            <th className="px-3 py-2">Monto</th>
            <th className="px-3 py-2">Cuotas</th>
            <th className="px-3 py-2">Valor cuota</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={`${row.fecha}-${row.descripcion_original}-${row.monto}`}
              className="rounded-2xl bg-slate-50 text-sm text-ink"
            >
              <td className="rounded-l-2xl px-3 py-3 font-semibold">{row.fecha}</td>
              <td className="px-3 py-3">
                <div className="font-semibold">{row.comercio_normalizado}</div>
                <div className="mt-1 text-xs text-slate">{row.descripcion_original}</div>
              </td>
              <td className="px-3 py-3">{row.tipo_tarjeta}</td>
              <td className="px-3 py-3">{row.categoria_comercio}</td>
              <td className="px-3 py-3">{formatCurrency(row.monto)}</td>
              <td className="px-3 py-3">{formatInteger(row.cuotas_pendientes)}</td>
              <td className="rounded-r-2xl px-3 py-3">{formatCurrency(row.valor_cuota)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
