import type { CardMovement, RawCardMovement } from "@/types/credit-card";

const COMMERCE_PATTERNS: Array<{ keyword: string; category: string }> = [
  { keyword: "FORTNITE", category: "Entretenimiento digital" },
  { keyword: "GOOGLE PLAY", category: "Entretenimiento digital" },
  { keyword: "STEAM", category: "Entretenimiento digital" },
  { keyword: "NETFLIX", category: "Suscripciones" },
  { keyword: "SPOTIFY", category: "Suscripciones" },
  { keyword: "GOOGLE ADS", category: "Servicios digitales" },
  { keyword: "MERCADOPAGO", category: "Marketplace" },
  { keyword: "MERCADOLIBRE", category: "Marketplace" },
  { keyword: "SHEIN", category: "Retail" },
  { keyword: "FALABELLA", category: "Retail" },
  { keyword: "JUMBO", category: "Supermercado" },
  { keyword: "LIDER", category: "Supermercado" },
  { keyword: "UBER EATS", category: "Delivery" },
  { keyword: "RAPPI", category: "Delivery" },
  { keyword: "UBER", category: "Transporte" },
  { keyword: "CLINICA", category: "Salud" },
  { keyword: "FARMACIAS", category: "Salud" },
  { keyword: "EASY", category: "Hogar" },
  { keyword: "REDGLOBA", category: "Servicios" }
];

function sanitizeText(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

function normalizeHeader(value: string) {
  return sanitizeText(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[./-]/g, "_")
    .replace(/\s+/g, "_");
}

function excelDateToIso(serial: number) {
  const utcDays = Math.floor(serial - 25569);
  const utcValue = utcDays * 86400;
  const dateInfo = new Date(utcValue * 1000);
  const month = `${dateInfo.getUTCMonth() + 1}`.padStart(2, "0");
  const day = `${dateInfo.getUTCDate()}`.padStart(2, "0");

  return `${dateInfo.getUTCFullYear()}-${month}-${day}`;
}

function normalizeDate(value: string | number | null) {
  if (value === null || value === "") {
    return null;
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return excelDateToIso(value);
  }

  const raw = String(value).trim();

  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return raw;
  }

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(raw)) {
    const [day, month, year] = raw.split("/");
    return `${year}-${month}-${day}`;
  }

  if (/^\d{2}-\d{2}-\d{4}$/.test(raw)) {
    const [day, month, year] = raw.split("-");
    return `${year}-${month}-${day}`;
  }

  const parsed = new Date(raw);

  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed.toISOString().slice(0, 10);
}

function normalizeNumericValue(value: number | string | null) {
  if (value === null || value === "") {
    return 0;
  }

  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  const sanitized = value
    .replace(/\$/g, "")
    .replace(/\./g, "")
    .replace(",", ".")
    .replace(/\s+/g, "")
    .trim();
  const parsed = Number(sanitized);

  return Number.isFinite(parsed) ? parsed : 0;
}

function normalizeDescription(description: string) {
  return sanitizeText(description)
    .replace(/^COMPRA\s+/i, "")
    .replace(/\*+/g, " ")
    .replace(/[^\w\s.-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}

function normalizeCardType(value: string | null): "Titular" | "Adicional" {
  const normalized = sanitizeText(value ?? "").toLowerCase();
  return normalized.includes("adic") ? "Adicional" : "Titular";
}

function classifyCommerce(normalizedCommerce: string) {
  const match = COMMERCE_PATTERNS.find((pattern) =>
    normalizedCommerce.includes(pattern.keyword)
  );

  return match?.category ?? "Otros";
}

function getWeekdayLabel(dateIso: string) {
  return new Intl.DateTimeFormat("es-CL", {
    weekday: "long"
  }).format(new Date(`${dateIso}T00:00:00`));
}

function getWeekNumber(dateIso: string) {
  const date = new Date(`${dateIso}T00:00:00`);
  const start = new Date(date.getFullYear(), 0, 1);
  const days = Math.floor(
    (date.getTime() - start.getTime()) / (24 * 60 * 60 * 1000)
  );

  return Math.ceil((days + start.getDay() + 1) / 7);
}

function isUsefulRow(record: RawCardMovement) {
  return Boolean(record.fecha && record.descripcion && record.monto);
}

export function normalizeIncomingRow(
  row: Record<string, unknown>
): RawCardMovement {
  const normalizedRow = Object.fromEntries(
    Object.entries(row).map(([key, value]) => [normalizeHeader(key), value])
  );

  return {
    fecha:
      (normalizedRow.fecha as string | number | null) ??
      (normalizedRow.date as string | number | null) ??
      null,
    descripcion:
      (normalizedRow.descripcion as string | null) ??
      (normalizedRow.description as string | null) ??
      null,
    titular_adicional:
      (normalizedRow.titular_adicional as string | null) ??
      (normalizedRow.tipo_tarjeta as string | null) ??
      (normalizedRow.card_type as string | null) ??
      null,
    monto:
      (normalizedRow.monto as number | string | null) ??
      (normalizedRow.amount as number | string | null) ??
      null,
    cuotas_pendientes:
      (normalizedRow.cuotas_pendientes as number | string | null) ??
      (normalizedRow.installments_pending as number | string | null) ??
      null,
    valor_cuota:
      (normalizedRow.valor_cuota as number | string | null) ??
      (normalizedRow.installment_value as number | string | null) ??
      null
  };
}

export function cleanCardMovements(rawRows: RawCardMovement[]): CardMovement[] {
  return rawRows
    .filter(isUsefulRow)
    .map((row) => {
      const fecha = normalizeDate(row.fecha);

      if (!fecha) {
        return null;
      }

      const descripcionOriginal = sanitizeText(String(row.descripcion ?? ""));
      const comercioNormalizado = normalizeDescription(descripcionOriginal);
      const tipoTarjeta = normalizeCardType(row.titular_adicional);
      const monto = normalizeNumericValue(row.monto);
      const cuotasPendientes = Math.max(
        0,
        Math.round(normalizeNumericValue(row.cuotas_pendientes))
      );
      const valorCuotaInput = normalizeNumericValue(row.valor_cuota);
      const valorCuota =
        valorCuotaInput > 0
          ? valorCuotaInput
          : cuotasPendientes > 0
            ? monto / Math.max(cuotasPendientes, 1)
            : monto;
      const date = new Date(`${fecha}T00:00:00`);

      if (!monto || !comercioNormalizado) {
        return null;
      }

      return {
        fecha,
        descripcion_original: descripcionOriginal,
        comercio_normalizado: comercioNormalizado,
        categoria_comercio: classifyCommerce(comercioNormalizado),
        tipo_tarjeta: tipoTarjeta,
        monto,
        cuotas_pendientes: cuotasPendientes,
        valor_cuota: Number(valorCuota.toFixed(2)),
        es_compra_en_cuotas: cuotasPendientes > 0,
        anio: date.getFullYear(),
        mes: date.getMonth() + 1,
        dia: date.getDate(),
        semana: getWeekNumber(fecha),
        dia_semana: getWeekdayLabel(fecha)
      };
    })
    .filter((row): row is CardMovement => Boolean(row))
    .sort((left, right) => left.fecha.localeCompare(right.fecha));
}
