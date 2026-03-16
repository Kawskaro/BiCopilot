export type RawCardMovement = {
  fecha: string | number | null;
  descripcion: string | null;
  titular_adicional: string | null;
  monto: number | string | null;
  cuotas_pendientes: number | string | null;
  valor_cuota: number | string | null;
};

export type CardMovement = {
  fecha: string;
  descripcion_original: string;
  comercio_normalizado: string;
  categoria_comercio: string;
  tipo_tarjeta: "Titular" | "Adicional";
  monto: number;
  cuotas_pendientes: number;
  valor_cuota: number;
  es_compra_en_cuotas: boolean;
  anio: number;
  mes: number;
  dia: number;
  semana: number;
  dia_semana: string;
};

export type DashboardFilters = {
  startDate: string;
  endDate: string;
  tipoTarjeta: "All" | "Titular" | "Adicional";
  comercio: string;
};

export type DashboardOptions = {
  minDate: string;
  maxDate: string;
  tiposTarjeta: Array<"Titular" | "Adicional">;
  comercios: string[];
};

export type DashboardKpis = {
  totalSpend: number;
  totalPurchases: number;
  averageTicket: number;
  installmentShare: number;
  additionalShare: number;
  topWeekday: string;
};

export type ChartPoint = {
  label: string;
  value: number;
};

export type CommerceFrequencyPoint = {
  comercio: string;
  compras: number;
  monto: number;
};

export type MonthPoint = {
  month: string;
  spend: number;
  purchases: number;
};

export type DailyPoint = {
  date: string;
  spend: number;
  purchases: number;
};

export type InsightSummary = {
  prompt: string;
  headline: string;
  overview: string;
  findings: string[];
  alerts: string[];
  recommendations: string[];
};
