import { cleanCardMovements, normalizeIncomingRow } from "@/lib/credit-card-cleaning";
import type { CardMovement } from "@/types/credit-card";

function detectDelimiter(line: string) {
  const commaCount = (line.match(/,/g) ?? []).length;
  const semicolonCount = (line.match(/;/g) ?? []).length;

  return semicolonCount > commaCount ? ";" : ",";
}

function parseCsvLine(line: string, delimiter: string) {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const nextChar = line[index + 1];

    if (char === '"' && inQuotes && nextChar === '"') {
      current += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === delimiter && !inQuotes) {
      result.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  result.push(current.trim());
  return result;
}

function parseCsvText(text: string) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return [];
  }

  const delimiter = detectDelimiter(lines[0]);
  const headers = parseCsvLine(lines[0], delimiter);

  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line, delimiter);
    const row: Record<string, unknown> = {};

    headers.forEach((header, index) => {
      row[header] = values[index] ?? null;
    });

    return row;
  });
}

function parseJsonText(text: string) {
  const parsed = JSON.parse(text);

  if (!Array.isArray(parsed)) {
    throw new Error("El archivo JSON debe contener un arreglo de movimientos.");
  }

  return parsed as Record<string, unknown>[];
}

export function parseUploadedDataset(
  fileName: string,
  fileContent: string
): CardMovement[] {
  const lowerName = fileName.toLowerCase();
  const rows =
    lowerName.endsWith(".json")
      ? parseJsonText(fileContent)
      : parseCsvText(fileContent);

  return cleanCardMovements(rows.map(normalizeIncomingRow));
}

export async function parseUploadedSpreadsheet(
  fileBuffer: ArrayBuffer
): Promise<CardMovement[]> {
  const XLSX = await import("xlsx");
  const workbook = XLSX.read(fileBuffer, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];

  if (!firstSheetName) {
    throw new Error("El archivo Excel no contiene una hoja principal.");
  }

  const worksheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, {
    defval: null
  });

  if (!rows.length) {
    throw new Error("La hoja principal no tiene filas de movimientos.");
  }

  return cleanCardMovements(rows.map(normalizeIncomingRow));
}
