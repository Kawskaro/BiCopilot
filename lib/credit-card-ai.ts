import { formatCompactCurrency, formatCurrency, formatPercent } from "@/lib/format";
import type {
  CardMovement,
  ChartPoint,
  DashboardKpis,
  InsightSummary
} from "@/types/credit-card";

type InsightContext = {
  records: CardMovement[];
  kpis: DashboardKpis;
  topCommerce?: ChartPoint;
  spendByCardHolder: ChartPoint[];
  installmentSplit: ChartPoint[];
};

export function buildCardInsightPrompt(context: InsightContext) {
  const additional = context.spendByCardHolder.find(
    (item) => item.label === "Adicional"
  )?.value;
  const cash = context.installmentSplit.find(
    (item) => item.label === "Al contado"
  )?.value;
  const installments = context.installmentSplit.find(
    (item) => item.label === "En cuotas"
  )?.value;

  return [
    "Actua como un analista financiero personal.",
    `Gasto total: ${formatCurrency(context.kpis.totalSpend)}.`,
    `Cantidad de compras: ${context.kpis.totalPurchases}.`,
    `Ticket promedio: ${formatCurrency(context.kpis.averageTicket)}.`,
    `Comercio principal: ${context.topCommerce?.label ?? "N/D"} por ${formatCurrency(
      context.topCommerce?.value ?? 0
    )}.`,
    `Participacion del adicional: ${formatPercent(context.kpis.additionalShare)}.`,
    `Participacion de compras en cuotas: ${formatPercent(
      context.kpis.installmentShare
    )}.`,
    `Monto adicional: ${formatCompactCurrency(additional ?? 0)}.`,
    `Monto cuotas: ${formatCompactCurrency(installments ?? 0)}.`,
    `Monto contado: ${formatCompactCurrency(cash ?? 0)}.`,
    `Dia de la semana con mas gasto: ${context.kpis.topWeekday}.`,
    "Entrega resumen general, hallazgos, alertas y recomendaciones."
  ].join(" ");
}

export function generateCardInsightsMock(context: InsightContext): InsightSummary {
  const prompt = buildCardInsightPrompt(context);
  const digitalPurchases = context.records.filter((record) =>
    ["Entretenimiento digital", "Suscripciones", "Servicios digitales"].includes(
      record.categoria_comercio
    )
  );
  const digitalShare = context.kpis.totalSpend
    ? (digitalPurchases.reduce((sum, record) => sum + record.monto, 0) /
        context.kpis.totalSpend) *
      100
    : 0;

  const headline = `El periodo acumula ${formatCurrency(
    context.kpis.totalSpend
  )} en consumo, con foco en ${context.topCommerce?.label ?? "los principales comercios"} y una mezcla de gasto que ya permite detectar patrones de uso.`;

  const overview = `Se registran ${context.kpis.totalPurchases} compras con un ticket promedio de ${formatCurrency(
    context.kpis.averageTicket
  )}. El mayor nivel de gasto se concentra en ${context.kpis.topWeekday} y el adicional representa ${formatPercent(
    context.kpis.additionalShare
  )} del total, lo que ayuda a separar consumo principal versus dependiente.`;

  const findings = [
    `${context.topCommerce?.label ?? "El comercio principal"} lidera el gasto con ${formatCurrency(
      context.topCommerce?.value ?? 0
    )}, por lo que conviene revisarlo como driver del presupuesto.`,
    `Las compras en cuotas pesan ${formatPercent(
      context.kpis.installmentShare
    )} del gasto total, lo que muestra el nivel de compromiso futuro ya adquirido.`,
    `Las compras digitales explican ${formatPercent(
      digitalShare
    )} del gasto, una señal util para detectar microconsumos recurrentes.`
  ];

  const alerts: string[] = [];

  if (context.kpis.additionalShare >= 35) {
    alerts.push(
      "El adicional concentra una porcion relevante del gasto total y merece seguimiento especifico."
    );
  }

  if (context.kpis.installmentShare >= 30) {
    alerts.push(
      "El uso de cuotas ya tiene un peso alto y puede tensionar meses futuros si se suma nueva deuda."
    );
  }

  if (digitalShare >= 18) {
    alerts.push(
      "Se observa una presencia importante de consumos digitales y suscripciones, con riesgo de goteo de gasto."
    );
  }

  if (!alerts.length) {
    alerts.push(
      "No aparecen alertas criticas inmediatas; el consumo luce relativamente distribuido y controlable."
    );
  }

  const recommendations = [
    "Separar visualmente gastos esenciales versus discrecionales para evaluar margen de ajuste real.",
    "Monitorear comercios digitales y suscripciones de bajo monto para evitar acumulacion silenciosa.",
    "Usar el dashboard mes a mes para comparar peso del adicional y evolucion de compras en cuotas."
  ];

  return {
    prompt,
    headline,
    overview,
    findings,
    alerts,
    recommendations
  };
}
