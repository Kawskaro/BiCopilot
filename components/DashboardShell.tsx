"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { ChartCard } from "@/components/ChartCard";
import { DataUploader } from "@/components/DataUploader";
import { ExecutiveSummaryCard } from "@/components/ExecutiveSummaryCard";
import { KpiCard } from "@/components/KpiCard";
import { SummaryTable } from "@/components/SummaryTable";
import { generateCardInsightsMock } from "@/lib/credit-card-ai";
import {
  buildDailySpendSeries,
  buildInstallmentSplit,
  buildJsonPreview,
  buildMonthlySpendSeries,
  buildSpendByCardHolder,
  buildTopCommerceByFrequency,
  buildTopCommerceBySpend,
  calculateDashboardKpis,
  filterCardMovements,
  getDashboardOptions
} from "@/lib/credit-card-metrics";
import {
  formatCompactNumber,
  formatCurrency,
  formatDateLabel,
  formatInteger,
  formatPercent
} from "@/lib/format";
import type { CardMovement, DashboardFilters } from "@/types/credit-card";

const BAR_COLORS = ["#0f766e", "#0284c7", "#22c55e", "#f59e0b", "#7c3aed"];
const PIE_COLORS = ["#0f766e", "#0ea5a4", "#f59e0b", "#0284c7"];

export function DashboardShell({
  records: initialRecords
}: {
  records: CardMovement[];
}) {
  const [records, setRecords] = useState(initialRecords);
  const [sourceLabel, setSourceLabel] = useState("Dataset demo de tarjeta");
  const options = getDashboardOptions(records);
  const [filters, setFilters] = useState<DashboardFilters>({
    startDate: options.minDate,
    endDate: options.maxDate,
    tipoTarjeta: "All",
    comercio: ""
  });

  useEffect(() => {
    setFilters({
      startDate: options.minDate,
      endDate: options.maxDate,
      tipoTarjeta: "All",
      comercio: ""
    });
  }, [records, options.minDate, options.maxDate]);

  const filteredRecords = filterCardMovements(records, filters);
  const kpis = calculateDashboardKpis(filteredRecords);
  const dailySeries = buildDailySpendSeries(filteredRecords);
  const monthlySeries = buildMonthlySpendSeries(filteredRecords);
  const spendByCardHolder = buildSpendByCardHolder(filteredRecords);
  const installmentSplit = buildInstallmentSplit(filteredRecords);
  const topCommerceBySpend = buildTopCommerceBySpend(filteredRecords);
  const topCommerceByFrequency = buildTopCommerceByFrequency(filteredRecords);
  const jsonPreview = buildJsonPreview(filteredRecords);
  const insightSummary = generateCardInsightsMock({
    records: filteredRecords,
    kpis,
    topCommerce: topCommerceBySpend[0],
    spendByCardHolder,
    installmentSplit
  });

  return (
    <main className="min-h-screen bg-hero px-4 py-8 text-ink md:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <section className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/80 p-6 shadow-panel backdrop-blur md:p-8">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
            <div className="max-w-3xl">
              <p className="inline-flex rounded-full bg-accentSoft px-3 py-1 text-sm font-semibold text-accent">
                Credit Card Spending Intelligence
              </p>
              <h1 className="mt-4 text-4xl font-semibold text-ink md:text-5xl">
                BI Copilot Lite
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate md:text-lg">
                Carga un resumen de compras en Excel o CSV, limpia la data,
                conviertela a JSON analitico y explora patrones de gasto con
                dashboards e insights automatizados.
              </p>
            </div>

            <div className="grid gap-3 rounded-3xl border border-slate-200 bg-slate-50/90 p-4 md:grid-cols-2 xl:min-w-[430px]">
              <label className="text-sm font-medium text-slate">
                Fecha inicio
                <input
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-ink outline-none transition focus:border-accent"
                  type="date"
                  value={filters.startDate}
                  min={options.minDate}
                  max={filters.endDate || options.maxDate}
                  onChange={(event) =>
                    setFilters((current) => ({
                      ...current,
                      startDate: event.target.value
                    }))
                  }
                />
              </label>
              <label className="text-sm font-medium text-slate">
                Fecha fin
                <input
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-ink outline-none transition focus:border-accent"
                  type="date"
                  value={filters.endDate}
                  min={filters.startDate || options.minDate}
                  max={options.maxDate}
                  onChange={(event) =>
                    setFilters((current) => ({
                      ...current,
                      endDate: event.target.value
                    }))
                  }
                />
              </label>
              <label className="text-sm font-medium text-slate">
                Tipo de tarjeta
                <select
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-ink outline-none transition focus:border-accent"
                  value={filters.tipoTarjeta}
                  onChange={(event) =>
                    setFilters((current) => ({
                      ...current,
                      tipoTarjeta: event.target.value as DashboardFilters["tipoTarjeta"]
                    }))
                  }
                >
                  <option value="All">Todas</option>
                  {options.tiposTarjeta.map((tipo) => (
                    <option key={tipo} value={tipo}>
                      {tipo}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-medium text-slate">
                Comercio
                <input
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-ink outline-none transition focus:border-accent"
                  type="text"
                  list="commerce-options"
                  placeholder="Buscar comercio"
                  value={filters.comercio}
                  onChange={(event) =>
                    setFilters((current) => ({
                      ...current,
                      comercio: event.target.value
                    }))
                  }
                />
                <datalist id="commerce-options">
                  {options.comercios.map((comercio) => (
                    <option key={comercio} value={comercio} />
                  ))}
                </datalist>
              </label>
            </div>
          </div>
        </section>

        <DataUploader
          sourceLabel={sourceLabel}
          onDataLoaded={(nextRecords, fileName) => {
            setRecords(nextRecords);
            setSourceLabel(`Archivo cargado: ${fileName}`);
          }}
          onReset={() => {
            setRecords(initialRecords);
            setSourceLabel("Dataset demo de tarjeta");
          }}
        />

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Gasto total"
            value={formatCurrency(kpis.totalSpend)}
            helper="Monto total consumido en el periodo filtrado"
            badge={formatInteger(kpis.totalPurchases)}
          />
          <KpiCard
            label="Compras"
            value={formatInteger(kpis.totalPurchases)}
            helper="Cantidad total de movimientos de compra"
            badge={`Top day: ${kpis.topWeekday}`}
          />
          <KpiCard
            label="Ticket promedio"
            value={formatCurrency(kpis.averageTicket)}
            helper="Promedio de monto por compra"
            badge={formatPercent(kpis.additionalShare)}
          />
          <KpiCard
            label="Peso de cuotas"
            value={formatPercent(kpis.installmentShare)}
            helper="Participacion del gasto financiado en cuotas"
            badge={formatPercent(100 - kpis.installmentShare)}
          />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.45fr_1fr]">
          <ChartCard
            title="Gasto por fecha"
            subtitle="Curva de consumo diario para detectar picos, semanas cargadas y comportamiento de gasto."
          >
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailySeries}>
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDateLabel}
                    stroke="#64748b"
                  />
                  <YAxis stroke="#64748b" tickFormatter={formatCompactNumber} />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    labelFormatter={(value) => formatDateLabel(String(value))}
                  />
                  <Line
                    dataKey="spend"
                    stroke="#0f766e"
                    strokeWidth={3}
                    dot={{ fill: "#0f766e", strokeWidth: 0, r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Analisis ejecutivo con IA"
            subtitle="Resumen mock generado a partir de estadisticas procesadas desde el archivo cargado."
          >
            <ExecutiveSummaryCard summary={insightSummary} />
          </ChartCard>
        </section>

        <section className="grid gap-6 xl:grid-cols-2">
          <ChartCard
            title="Gasto por mes"
            subtitle="Comparacion mensual de consumo para ver tendencia y estacionalidad del gasto."
          >
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlySeries}>
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                  <XAxis dataKey="month" stroke="#64748b" />
                  <YAxis stroke="#64748b" tickFormatter={formatCompactNumber} />
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Bar dataKey="spend" radius={[12, 12, 0, 0]}>
                    {monthlySeries.map((entry, index) => (
                      <Cell
                        key={entry.month}
                        fill={BAR_COLORS[index % BAR_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Top comercios por monto"
            subtitle="Ranking de comercios que mas pesan en el presupuesto total."
          >
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topCommerceBySpend} layout="vertical">
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                  <XAxis type="number" stroke="#64748b" tickFormatter={formatCompactNumber} />
                  <YAxis type="category" dataKey="label" stroke="#64748b" width={130} />
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Bar dataKey="value" fill="#0284c7" radius={[0, 12, 12, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </section>

        <section className="grid gap-6 xl:grid-cols-3">
          <ChartCard
            title="Titular vs adicional"
            subtitle="Distribucion del gasto segun quien uso la tarjeta."
          >
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={spendByCardHolder}
                    dataKey="value"
                    nameKey="label"
                    innerRadius={58}
                    outerRadius={96}
                  >
                    {spendByCardHolder.map((entry, index) => (
                      <Cell
                        key={entry.label}
                        fill={PIE_COLORS[index % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Cuotas vs contado"
            subtitle="Comparacion entre gasto financiado y compras pagadas sin cuotas."
          >
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={installmentSplit}
                    dataKey="value"
                    nameKey="label"
                    innerRadius={58}
                    outerRadius={96}
                  >
                    {installmentSplit.map((entry, index) => (
                      <Cell
                        key={entry.label}
                        fill={PIE_COLORS[(index + 2) % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Top comercios por frecuencia"
            subtitle="Comercios mas repetidos para detectar habitos y consumos recurrentes."
          >
            <div className="space-y-3">
              {topCommerceByFrequency.map((item, index) => (
                <div
                  key={item.comercio}
                  className="rounded-2xl bg-slate-50 px-4 py-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {index + 1}. {item.comercio}
                      </p>
                      <p className="mt-1 text-xs text-slate">
                        {item.compras} compras
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-ink">
                      {formatCurrency(item.monto)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </ChartCard>
        </section>

        <ChartCard
          title="Detalle filtrable de movimientos"
          subtitle="Vista operativa para validar limpieza, comercio normalizado y variables calculadas."
        >
          <SummaryTable rows={filteredRecords} />
        </ChartCard>

        <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <ChartCard
            title="JSON procesado"
            subtitle="Muestra del output estructurado que queda listo para reuso analitico."
          >
            <pre className="max-h-[420px] overflow-auto rounded-3xl bg-slate-950 p-5 text-xs leading-6 text-slate-100">
              {JSON.stringify(jsonPreview, null, 2)}
            </pre>
          </ChartCard>

          <ChartCard
            title="Flujo de datos"
            subtitle="Como se transforma el resumen de tarjeta en un activo analitico."
          >
            <div className="space-y-3">
              {[
                "1. Carga de Excel o CSV con movimientos de tarjeta.",
                "2. Estandarizacion de columnas, fechas, montos y tipo de tarjeta.",
                "3. Limpieza de descripciones y creacion de comercio normalizado.",
                "4. Enriquecimiento con anio, mes, semana, dia y clasificacion.",
                "5. Calculo de KPIs y datasets para visualizacion.",
                "6. Generacion de insights ejecutivos en espanol."
              ].map((step) => (
                <div key={step} className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate">
                  {step}
                </div>
              ))}
            </div>
          </ChartCard>
        </section>
      </div>
    </main>
  );
}
