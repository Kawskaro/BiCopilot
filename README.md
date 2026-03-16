# BI Copilot Lite

Demo profesional de analisis de resúmenes de compras con tarjeta de credito, construida con Next.js, TypeScript, Tailwind y Recharts.

## Arquitectura

- `app/`: entrypoint de Next.js, layout y pagina principal.
- `components/`: dashboard, uploader, tablas y tarjetas reutilizables.
- `data/`: dataset demo local para mostrar el flujo sin depender de un archivo externo.
- `lib/`: parsing de Excel/CSV, limpieza, transformacion a JSON, metricas y capa IA mock.
- `types/`: contratos del dominio de movimientos de tarjeta y del dashboard.

## Flujo de datos

1. El usuario carga un archivo `xlsx`, `xls` o `csv`.
2. `lib/file-import.ts` lee la hoja principal o el CSV y entrega filas crudas.
3. `lib/credit-card-cleaning.ts` estandariza encabezados, normaliza fechas y montos, limpia descripciones y genera `comercio_normalizado`.
4. La data se transforma a JSON analitico enriquecido con anio, mes, dia, semana, categoria y flags de cuotas.
5. `lib/credit-card-metrics.ts` calcula KPIs y prepara datasets para charts.
6. `lib/credit-card-ai.ts` genera un resumen ejecutivo mock a partir de estadisticas resumidas.
7. `components/DashboardShell.tsx` renderiza filtros, graficos, tabla detallada y preview del JSON.

## Estructura

```text
app/
components/
data/
lib/
types/
```

## Columnas esperadas

- `FECHA` o `fecha`
- `DESCRIPCION` o `descripcion`
- `TITULAR/ADICIONAL`, `titular_adicional` o `tipo_tarjeta`
- `MONTO` o `monto`
- `CUOTAS PENDIENTES` o `cuotas_pendientes`
- `VALOR CUOTA` o `valor_cuota`

## Ejecutar localmente

```bash
npm install
npm run dev
```

Abrir `http://localhost:3000`.

## Despliegue en Vercel

1. Subir el repositorio a GitHub.
2. Importar el proyecto en Vercel.
3. Seleccionar el preset `Next.js`.
4. Build command: `npm run build`.
5. Output: default de Next.js.

No requiere variables de entorno para el MVP actual.

## Version 2

- Conectar OpenAI API para generar insights reales.
- Permitir elegir hoja del Excel cuando existan varias.
- Agregar categorizacion configurable por reglas.
- Exportar dashboard e insights a PDF.
- Incorporar comparacion mes contra mes y alertas por umbral.
