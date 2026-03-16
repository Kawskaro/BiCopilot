import type {
  CardMovement,
  ChartPoint,
  CommerceFrequencyPoint,
  DailyPoint,
  DashboardFilters,
  DashboardKpis,
  DashboardOptions,
  MonthPoint
} from "@/types/credit-card";

export function getDashboardOptions(records: CardMovement[]): DashboardOptions {
  return {
    minDate: records[0]?.fecha ?? "",
    maxDate: records.at(-1)?.fecha ?? "",
    tiposTarjeta: Array.from(new Set(records.map((record) => record.tipo_tarjeta))),
    comercios: Array.from(
      new Set(records.map((record) => record.comercio_normalizado))
    ).sort((left, right) => left.localeCompare(right))
  };
}

export function filterCardMovements(
  records: CardMovement[],
  filters: DashboardFilters
) {
  return records.filter((record) => {
    const matchesStart = !filters.startDate || record.fecha >= filters.startDate;
    const matchesEnd = !filters.endDate || record.fecha <= filters.endDate;
    const matchesTipo =
      filters.tipoTarjeta === "All" || record.tipo_tarjeta === filters.tipoTarjeta;
    const normalizedSearch = filters.comercio.trim().toUpperCase();
    const matchesCommerce =
      !normalizedSearch ||
      record.comercio_normalizado.includes(normalizedSearch) ||
      record.descripcion_original.toUpperCase().includes(normalizedSearch);

    return matchesStart && matchesEnd && matchesTipo && matchesCommerce;
  });
}

export function calculateDashboardKpis(records: CardMovement[]): DashboardKpis {
  const totalSpend = records.reduce((sum, record) => sum + record.monto, 0);
  const totalPurchases = records.length;
  const averageTicket = totalPurchases ? totalSpend / totalPurchases : 0;
  const installmentSpend = records
    .filter((record) => record.es_compra_en_cuotas)
    .reduce((sum, record) => sum + record.monto, 0);
  const additionalSpend = records
    .filter((record) => record.tipo_tarjeta === "Adicional")
    .reduce((sum, record) => sum + record.monto, 0);

  const weekdayMap = new Map<string, number>();
  records.forEach((record) => {
    weekdayMap.set(
      record.dia_semana,
      (weekdayMap.get(record.dia_semana) ?? 0) + record.monto
    );
  });

  const topWeekday =
    Array.from(weekdayMap.entries()).sort((left, right) => right[1] - left[1])[0]?.[0] ??
    "N/D";

  return {
    totalSpend,
    totalPurchases,
    averageTicket,
    installmentShare: totalSpend ? (installmentSpend / totalSpend) * 100 : 0,
    additionalShare: totalSpend ? (additionalSpend / totalSpend) * 100 : 0,
    topWeekday
  };
}

export function buildDailySpendSeries(records: CardMovement[]): DailyPoint[] {
  const map = new Map<string, DailyPoint>();

  records.forEach((record) => {
    const current = map.get(record.fecha) ?? {
      date: record.fecha,
      spend: 0,
      purchases: 0
    };
    current.spend += record.monto;
    current.purchases += 1;
    map.set(record.fecha, current);
  });

  return Array.from(map.values()).map((item) => ({
    ...item,
    spend: Number(item.spend.toFixed(2))
  }));
}

export function buildMonthlySpendSeries(records: CardMovement[]): MonthPoint[] {
  const map = new Map<string, MonthPoint>();

  records.forEach((record) => {
    const key = `${record.anio}-${String(record.mes).padStart(2, "0")}`;
    const current = map.get(key) ?? { month: key, spend: 0, purchases: 0 };
    current.spend += record.monto;
    current.purchases += 1;
    map.set(key, current);
  });

  return Array.from(map.values()).map((item) => ({
    ...item,
    spend: Number(item.spend.toFixed(2))
  }));
}

function sortChartPoints(points: ChartPoint[]) {
  return points.sort((left, right) => right.value - left.value);
}

export function buildSpendByCardHolder(records: CardMovement[]): ChartPoint[] {
  const map = new Map<string, number>();
  records.forEach((record) => {
    map.set(record.tipo_tarjeta, (map.get(record.tipo_tarjeta) ?? 0) + record.monto);
  });

  return sortChartPoints(
    Array.from(map.entries()).map(([label, value]) => ({ label, value }))
  );
}

export function buildInstallmentSplit(records: CardMovement[]): ChartPoint[] {
  const installmentSpend = records
    .filter((record) => record.es_compra_en_cuotas)
    .reduce((sum, record) => sum + record.monto, 0);
  const cashSpend = records
    .filter((record) => !record.es_compra_en_cuotas)
    .reduce((sum, record) => sum + record.monto, 0);

  return [
    { label: "En cuotas", value: installmentSpend },
    { label: "Al contado", value: cashSpend }
  ];
}

export function buildTopCommerceBySpend(records: CardMovement[]): ChartPoint[] {
  const map = new Map<string, number>();
  records.forEach((record) => {
    map.set(
      record.comercio_normalizado,
      (map.get(record.comercio_normalizado) ?? 0) + record.monto
    );
  });

  return sortChartPoints(
    Array.from(map.entries()).map(([label, value]) => ({ label, value }))
  ).slice(0, 10);
}

export function buildTopCommerceByFrequency(
  records: CardMovement[]
): CommerceFrequencyPoint[] {
  const map = new Map<string, CommerceFrequencyPoint>();

  records.forEach((record) => {
    const current = map.get(record.comercio_normalizado) ?? {
      comercio: record.comercio_normalizado,
      compras: 0,
      monto: 0
    };
    current.compras += 1;
    current.monto += record.monto;
    map.set(record.comercio_normalizado, current);
  });

  return Array.from(map.values())
    .map((entry) => ({ ...entry, monto: Number(entry.monto.toFixed(2)) }))
    .sort((left, right) => right.compras - left.compras)
    .slice(0, 10);
}

export function buildJsonPreview(records: CardMovement[], count = 6) {
  return records.slice(0, count);
}
