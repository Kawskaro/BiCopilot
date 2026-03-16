"use client";

import { useRef, useState, useTransition, type ChangeEvent } from "react";
import {
  parseUploadedDataset,
  parseUploadedSpreadsheet
} from "@/lib/file-import";
import type { CardMovement } from "@/types/credit-card";

export function DataUploader({
  onDataLoaded,
  onReset,
  sourceLabel
}: {
  onDataLoaded: (records: CardMovement[], fileName: string) => void;
  onReset: () => void;
  sourceLabel: string;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setError(null);

    const lowerName = file.name.toLowerCase();
    const reader = new FileReader();

    reader.onload = () => {
      startTransition(async () => {
        try {
          const records =
            lowerName.endsWith(".xlsx") || lowerName.endsWith(".xls")
              ? await parseUploadedSpreadsheet(reader.result as ArrayBuffer)
              : parseUploadedDataset(file.name, String(reader.result ?? ""));

          if (!records.length) {
            throw new Error(
              "No se encontraron filas validas despues de limpiar el archivo."
            );
          }

          onDataLoaded(records, file.name);
        } catch (parseError) {
          const message =
            parseError instanceof Error
              ? parseError.message
              : "No fue posible interpretar el archivo.";
          setError(message);
        } finally {
          if (inputRef.current) {
            inputRef.current.value = "";
          }
        }
      });
    };

    if (lowerName.endsWith(".xlsx") || lowerName.endsWith(".xls")) {
      reader.readAsArrayBuffer(file);
      return;
    }

    reader.readAsText(file);
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-slate-50/80 p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-ink">
            Fuente actual: {sourceLabel}
          </p>
          <p className="mt-1 text-sm text-slate">
            Sube un Excel o CSV de resumen de compras para limpiar la data y reconstruir el dashboard.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <label className="cursor-pointer rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">
            {isPending ? "Procesando..." : "Cargar archivo"}
            <input
              ref={inputRef}
              type="file"
              accept=".xlsx,.xls,.csv,.json"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>
          <button
            type="button"
            onClick={onReset}
            className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-ink transition hover:border-slate-400"
          >
            Usar dataset demo
          </button>
        </div>
      </div>

      {error ? (
        <p className="mt-3 rounded-2xl bg-rose-50 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
