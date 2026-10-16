
"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays, CircleDollarSign, FileDown, Search, TrendingDown, TrendingUp, TriangleAlert } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type Movement = {
  id: number;
  property: string;
  resident: string;
  concept: string;
  amount: number;
  paid: number;
  pending: number;
  status: string;
  date: string;
  type: string;
};
type Summary = {
  totalBilled: number;
  totalPaid: number;
  totalPending: number;
  totalFines: number;
};
type ReportResponse = {
  movimientos: Movement[];
  resumen: Summary;
  error?: string;
};
const periods = [
  { value: "current-month", label: "Este mes" },
  { value: "previous-month", label: "Mes anterior" },
  { value: "current-year", label: "Este año" },
  { value: "custom", label: "Personalizado" },
];
function fechaGuatemala() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Guatemala",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value || "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}
function getDateRange(period: string, startDate: string, endDate: string) {
  if (period === "custom") {
    if (!startDate || !endDate || startDate > endDate) return null;
    return { inicio: startDate, fin: endDate };
  }
  const hoy = fechaGuatemala();
  const [year, month] = hoy.split("-").map(Number);
  const format = (y: number, m: number, d: number) =>
    `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  if (period === "current-year") {
    return { inicio: format(year, 1, 1), fin: hoy };
  }
  if (period === "previous-month") {
    const y = month === 1 ? year - 1 : year;
    const m = month === 1 ? 12 : month - 1;
    const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return { inicio: format(y, m, 1), fin: format(y, m, last) };
  }
  return { inicio: format(year, month, 1), fin: hoy };
}
function getPeriodLabel(period: string, startDate: string, endDate: string) {
  if (period === "custom") return `${startDate} al ${endDate}`;
  return periods.find((item) => item.value === period)?.label || "Este mes";
}
function getPeriodDescription(period: string) {
  switch (period) {
    case "current-month": return "Información correspondiente al mes actual.";
    case "previous-month": return "Información correspondiente al mes anterior.";
    case "current-year": return "Información acumulada del año actual.";
    case "custom": return "Selecciona el rango de fechas que deseas consultar.";
    default: return "";
  }
}
function calculateSummary(data: Movement[]): Summary {
  return data.reduce<Summary>((acc, item) => {
    acc.totalBilled += item.amount;
    acc.totalPaid += item.paid;
    acc.totalPending += item.pending;
    if (String(item.type).toUpperCase().includes("MULTA")) acc.totalFines += item.amount;
    return acc;
  }, { totalBilled: 0, totalPaid: 0, totalPending: 0, totalFines: 0 });
}
function formatCurrency(amount: number) {
  return new Intl.NumberFormat("es-GT", {
    style: "currency",
    currency: "GTQ",
    minimumFractionDigits: 2,
  }).format(amount);
}
function formatDate(date: string) {
  const value = String(date).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value || "-";
  return new Intl.DateTimeFormat("es-GT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}
export default function FinancialReportPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Todos");
  const [period, setPeriod] = useState("current-month");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [initialized, setInitialized] = useState(false);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [exportOpen, setExportOpen] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedPeriod = params.get("period") || "current-month";
    if (periods.some((item) => item.value === requestedPeriod)) setPeriod(requestedPeriod);
    setStartDate(params.get("startDate") || "");
    setEndDate(params.get("endDate") || "");
    setInitialized(true);
  }, []);
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (exportRef.current && !exportRef.current.contains(event.target as Node)) setExportOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  const range = useMemo(() => getDateRange(period, startDate, endDate), [period, startDate, endDate]);
  useEffect(() => {
    if (!initialized) return;
    if (!range) {
      setMovements([]);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    async function loadReport() {
      try {
        setLoading(true);
        setError("");
        const params = new URLSearchParams({ inicio: range!.inicio, fin: range!.fin });
        const response = await fetch(`${API_URL}/api/reportes/financiero?${params.toString()}`, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        const data: ReportResponse = await response.json();
        if (!response.ok) throw new Error(data.error || "No se pudo consultar el reporte financiero.");
        if (!Array.isArray(data.movimientos)) throw new Error("El servidor devolvió datos financieros inválidos.");
        if (controller.signal.aborted) return;
        setMovements(data.movimientos.map((item) => ({
          ...item,
          amount: Number(item.amount) || 0,
          paid: Number(item.paid) || 0,
          pending: Number(item.pending) || 0,
        })));
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setMovements([]);
          setError(loadError instanceof Error ? loadError.message : "Error al cargar el reporte.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void loadReport();
    return () => controller.abort();
  }, [initialized, range?.inicio, range?.fin, reloadKey]);
  const filteredMovements = useMemo(() => {
    const value = search.toLocaleLowerCase("es-GT").trim();
    return movements.filter((movement) => {
      const matchesSearch = !value ||
        movement.property.toLocaleLowerCase("es-GT").includes(value) ||
        movement.resident.toLocaleLowerCase("es-GT").includes(value) ||
        movement.concept.toLocaleLowerCase("es-GT").includes(value);
      const matchesStatus = status === "Todos" || movement.status === status;
      return matchesSearch && matchesStatus;
    });
  }, [movements, search, status]);
  const summary = useMemo(() => calculateSummary(filteredMovements), [filteredMovements]);
  async function handleExportPDF() {
    setExportOpen(false);
    if (!range || loading || exporting || error) return;
    try {
      setExporting(true);
      const [{ jsPDF }, autoTableModule] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
      ]);
      const autoTable = autoTableModule.default;
      const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      const pageWidth = doc.internal.pageSize.getWidth();
      const periodLabel = getPeriodLabel(period, range.inicio, range.fin);
      const generatedDate = new Intl.DateTimeFormat("es-GT", {
        timeZone: "America/Guatemala",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(new Date());
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text("NEXORIA", 14, 18);
      doc.setFontSize(16);
      doc.text("Reporte financiero", 14, 28);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(`Período: ${periodLabel}`, 14, 36);
      doc.text(`Generado: ${generatedDate}`, 14, 42);
      doc.setDrawColor(203, 213, 225);
      doc.line(14, 47, pageWidth - 14, 47);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("Resumen financiero", 14, 57);
      autoTable(doc, {
        startY: 62,
        head: [["Total facturado", "Total pagado", "Pendiente", "Multas"]],
        body: [[formatCurrency(summary.totalBilled), formatCurrency(summary.totalPaid), formatCurrency(summary.totalPending), formatCurrency(summary.totalFines)]],
        theme: "grid",
        styles: { font: "helvetica", fontSize: 10, cellPadding: 4, textColor: [51, 65, 85], lineColor: [226, 232, 240], lineWidth: 0.2 },
        headStyles: { fillColor: [241, 245, 249], textColor: [51, 65, 85], fontStyle: "bold" },
        bodyStyles: { fillColor: [255, 255, 255], fontStyle: "bold" },
        margin: { left: 14, right: 14 },
      });
      const summaryEnd = (doc as typeof doc & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 82;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("Movimientos financieros", 14, summaryEnd + 12);
      autoTable(doc, {
        startY: summaryEnd + 17,
        head: [["Propiedad", "Residente", "Concepto", "Fecha", "Monto", "Estado"]],
        body: filteredMovements.map((movement) => [
          movement.property,
          movement.resident,
          movement.concept,
          formatDate(movement.date),
          formatCurrency(movement.amount),
          movement.status,
        ]),
        theme: "striped",
        styles: { font: "helvetica", fontSize: 9, cellPadding: 3.5, textColor: [51, 65, 85], lineColor: [226, 232, 240], lineWidth: 0.15 },
        headStyles: { fillColor: [51, 65, 85], textColor: [255, 255, 255], fontStyle: "bold" },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        columnStyles: {
          0: { cellWidth: 27 },
          1: { cellWidth: 47 },
          2: { cellWidth: 72 },
          3: { cellWidth: 35 },
          4: { cellWidth: 35, halign: "right" },
          5: { cellWidth: 30, halign: "center" },
        },
        margin: { left: 14, right: 14, bottom: 16 },
        didDrawPage: () => {
          const pageHeight = doc.internal.pageSize.getHeight();
          doc.setFont("helvetica", "normal");
          doc.setFontSize(8);
          doc.setTextColor(100, 116, 139);
          doc.text("NEXORIA - Reporte financiero", 14, pageHeight - 7);
          doc.text(`Página ${doc.getNumberOfPages()}`, pageWidth - 14, pageHeight - 7, { align: "right" });
        },
      });
      doc.save("reporte-financiero.pdf");
    } catch (exportError) {
      console.error("Error al exportar PDF:", exportError);
      setError("No se pudo generar el archivo PDF.");
    } finally {
      setExporting(false);
    }
  }
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Encabezado */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link href="/reportes" className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-800">
              <ArrowLeft size={17} /> Volver a reportes
            </Link>
            <h1 className="text-2xl font-semibold text-slate-900">Reporte financiero</h1>
            <p className="mt-1 text-sm text-slate-500">Consulta cuotas, pagos, multas y saldos pendientes del residencial.</p>
          </div>
          {/* Exportación PDF */}
          <div ref={exportRef} className="relative">
            <button type="button" onClick={() => setExportOpen((current) => !current)} disabled={loading || exporting || !range || Boolean(error)} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
              <FileDown size={18} /> {exporting ? "Generando PDF..." : "Exportar"}
            </button>
            {exportOpen && (
              <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                <button type="button" onClick={() => void handleExportPDF()} className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-700 transition hover:bg-slate-50">
                  <FileDown size={18} className="text-slate-500" />
                  <div>
                    <p className="font-medium">Exportar como PDF</p>
                    <p className="text-xs text-slate-400">Reporte listo para imprimir</p>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
        {/* Período */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full sm:max-w-xs">
              <label htmlFor="period" className="mb-2 block text-sm font-medium text-slate-700">Período</label>
              <select id="period" value={period} onChange={(event) => setPeriod(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400">
                {periods.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CalendarDays size={18} />
              <span>{getPeriodDescription(period)}</span>
            </div>
          </div>
          {period === "custom" && (
            <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <div>
                <label htmlFor="startDate" className="mb-2 block text-sm font-medium text-slate-700">Fecha inicial</label>
                <input id="startDate" type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400" />
              </div>
              <div>
                <label htmlFor="endDate" className="mb-2 block text-sm font-medium text-slate-700">Fecha final</label>
                <input id="endDate" type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400" />
              </div>
              {!range && <p className="text-sm text-amber-700 sm:col-span-2">Selecciona un rango de fechas válido para generar el reporte.</p>}
            </div>
          )}
        </section>
        {/* Errores */}
        {error && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{error}</span>
            <button type="button" onClick={() => setReloadKey((current) => current + 1)} className="font-medium underline">Reintentar</button>
          </div>
        )}
        {/* Resumen */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard label="Total facturado" value={loading ? "..." : formatCurrency(summary.totalBilled)} icon={<CircleDollarSign size={21} />} />
          <SummaryCard label="Total pagado" value={loading ? "..." : formatCurrency(summary.totalPaid)} icon={<TrendingUp size={21} />} />
          <SummaryCard label="Pendiente" value={loading ? "..." : formatCurrency(summary.totalPending)} icon={<TrendingDown size={21} />} />
          <SummaryCard label="Multas" value={loading ? "..." : formatCurrency(summary.totalFines)} icon={<TriangleAlert size={21} />} />
        </section>
        {/* Filtros */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid gap-4 md:grid-cols-[1fr_220px]">
            <div className="relative">
              <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="text" placeholder="Buscar por propiedad, residente o concepto..." value={search} onChange={(event) => setSearch(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400" />
            </div>
            <select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400">
              <option>Todos</option>
              <option>Pagado</option>
              <option>Pendiente</option>
            </select>
          </div>
        </section>
        {/* Movimientos */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-900">Movimientos financieros</h2>
            <span className="text-sm text-slate-500">{loading ? "Cargando..." : `${filteredMovements.length} resultado${filteredMovements.length !== 1 ? "s" : ""}`}</span>
          </div>
          {!loading && filteredMovements.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Search size={32} className="mx-auto mb-3 text-slate-300" />
              <p className="font-medium text-slate-700">No encontramos movimientos</p>
              <p className="mt-1 text-sm text-slate-500">Intenta cambiar el período o los filtros de búsqueda.</p>
            </div>
          ) : loading ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">Cargando movimientos financieros...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-3">Propiedad</th>
                    <th className="px-5 py-3">Residente</th>
                    <th className="px-5 py-3">Concepto</th>
                    <th className="px-5 py-3">Fecha</th>
                    <th className="px-5 py-3">Monto</th>
                    <th className="px-5 py-3">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMovements.map((movement) => (
                    <tr key={movement.id} className="text-sm transition hover:bg-slate-50">
                      <td className="px-5 py-4 font-medium text-slate-900">{movement.property}</td>
                      <td className="px-5 py-4 text-slate-700">{movement.resident}</td>
                      <td className="px-5 py-4 text-slate-700">{movement.concept}</td>
                      <td className="px-5 py-4 text-slate-500">{formatDate(movement.date)}</td>
                      <td className="px-5 py-4 font-medium text-slate-900">{formatCurrency(movement.amount)}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${movement.status === "Pagado" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                          {movement.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
function SummaryCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">{icon}</div>
      </div>
    </div>
  );
}
