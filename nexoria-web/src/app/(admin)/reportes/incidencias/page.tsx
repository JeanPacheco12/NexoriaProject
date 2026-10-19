
"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, CalendarDays, CheckCircle2, Clock3, FileDown, Search, Wrench } from "lucide-react";
type Incident = {
  id: number;
  title: string;
  property: string;
  category: string;
  date: string;
  status: string;
  priority: string;
};
type Summary = {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
};
type ReportResponse = {
  periodo: { inicio: string; fin: string };
  resumen: Summary;
  incidencias: Incident[];
  error?: string;
};
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
function fechaGuatemala() {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Guatemala", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const get = (type: string) => parts.find((item) => item.type === type)?.value || "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}
function getDateRange(period: string, startDate: string, endDate: string) {
  if (period === "custom") {
    if (!startDate || !endDate || startDate > endDate) return null;
    return { inicio: startDate, fin: endDate };
  }
  const [year, month] = fechaGuatemala().split("-").map(Number);
  const format = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  if (period === "current-year") return { inicio: format(year, 1, 1), fin: fechaGuatemala() };
  if (period === "previous-month") {
    const y = month === 1 ? year - 1 : year;
    const m = month === 1 ? 12 : month - 1;
    return { inicio: format(y, m, 1), fin: format(y, m, new Date(Date.UTC(y, m, 0)).getUTCDate()) };
  }
  return { inicio: format(year, month, 1), fin: fechaGuatemala() };
}
function formatDate(value: string) {
  const date = String(value || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return date || "-";
  return new Intl.DateTimeFormat("es-GT", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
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
function calculateSummary(data: Incident[]): Summary {
  return {
    total: data.length,
    open: data.filter((item) => item.status === "Abierta").length,
    inProgress: data.filter((item) => item.status === "En progreso").length,
    resolved: data.filter((item) => item.status === "Resuelta").length,
  };
}
function getStatusClasses(status: string) {
  switch (status) {
    case "Abierta": return "bg-red-50 text-red-700";
    case "En progreso": return "bg-amber-50 text-amber-700";
    case "Resuelta": return "bg-emerald-50 text-emerald-700";
    default: return "bg-slate-100 text-slate-600";
  }
}
function getPriorityClasses(priority: string) {
  switch (priority) {
    case "Alta": return "bg-red-50 text-red-700";
    case "Media": return "bg-amber-50 text-amber-700";
    case "Baja": return "bg-blue-50 text-blue-700";
    default: return "bg-slate-100 text-slate-600";
  }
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
async function exportToPDF(data: Incident[], summary: Summary, inicio: string, fin: string) {
  const [{ jsPDF }, autoTableModule] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const autoTable = autoTableModule.default;
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const generatedDate = new Intl.DateTimeFormat("es-GT", { timeZone: "America/Guatemala", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date());
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("NEXORIA", 14, 18);
  doc.setFontSize(16);
  doc.text("Reporte de incidencias", 14, 28);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Período: ${formatDate(inicio)} al ${formatDate(fin)}`, 14, 36);
  doc.text(`Generado: ${generatedDate}`, 14, 42);
  doc.setDrawColor(203, 213, 225);
  doc.line(14, 47, pageWidth - 14, 47);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Resumen de incidencias", 14, 57);
  autoTable(doc, {
    startY: 62,
    head: [["Total de incidencias", "Abiertas", "En progreso", "Resueltas"]],
    body: [[String(summary.total), String(summary.open), String(summary.inProgress), String(summary.resolved)]],
    theme: "grid",
    styles: { font: "helvetica", fontSize: 10, cellPadding: 4, textColor: [51, 65, 85], lineColor: [226, 232, 240], lineWidth: 0.2, halign: "center" },
    headStyles: { fillColor: [241, 245, 249], textColor: [51, 65, 85], fontStyle: "bold" },
    bodyStyles: { fillColor: [255, 255, 255], fontStyle: "bold" },
    margin: { left: 14, right: 14 },
  });
  const summaryEnd = (doc as typeof doc & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 82;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Incidencias registradas", 14, summaryEnd + 12);
  autoTable(doc, {
    startY: summaryEnd + 17,
    head: [["Incidencia", "Propiedad / Área", "Categoría", "Fecha", "Prioridad", "Estado"]],
    body: data.map((item) => [item.title, item.property, item.category, formatDate(item.date), item.priority, item.status]),
    theme: "striped",
    styles: { font: "helvetica", fontSize: 9, cellPadding: 3.5, textColor: [51, 65, 85], lineColor: [226, 232, 240], lineWidth: 0.15 },
    headStyles: { fillColor: [51, 65, 85], textColor: [255, 255, 255], fontStyle: "bold" },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { cellWidth: 72 },
      1: { cellWidth: 45 },
      2: { cellWidth: 42 },
      3: { cellWidth: 38 },
      4: { cellWidth: 32, halign: "center" },
      5: { cellWidth: 35, halign: "center" },
    },
    margin: { left: 14, right: 14, bottom: 16 },
    didDrawPage: () => {
      const pageHeight = doc.internal.pageSize.getHeight();
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text("NEXORIA - Reporte de incidencias", 14, pageHeight - 7);
      doc.text(`Página ${doc.getNumberOfPages()}`, pageWidth - 14, pageHeight - 7, { align: "right" });
    },
  });
  doc.save(`reporte-incidencias-${inicio}-${fin}.pdf`);
}
export default function IncidentsReportPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Todos");
  const [period, setPeriod] = useState("current-month");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [initialized, setInitialized] = useState(false);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedPeriod = params.get("period") || "current-month";
    if (["current-month", "previous-month", "current-year", "custom"].includes(requestedPeriod)) setPeriod(requestedPeriod);
    setStartDate(params.get("startDate") || "");
    setEndDate(params.get("endDate") || "");
    setInitialized(true);
  }, []);
  const range = useMemo(() => getDateRange(period, startDate, endDate), [period, startDate, endDate]);
  useEffect(() => {
    if (!initialized) return;
    if (!range) {
      setIncidents([]);
      setLoading(false);
      setError("");
      return;
    }
    const controller = new AbortController();
    async function loadReport() {
      setLoading(true);
      setError("");
      setIncidents([]);
      try {
        const params = new URLSearchParams({ inicio: range!.inicio, fin: range!.fin });
        const response = await fetch(`${API_URL}/api/reportes/incidencias?${params.toString()}`, { credentials: "include", cache: "no-store", signal: controller.signal });
        const payload: ReportResponse = await response.json();
        if (!response.ok) throw new Error(payload.error || "No se pudo consultar el reporte de incidencias.");
        if (!Array.isArray(payload.incidencias)) throw new Error("El servidor devolvió datos de incidencias inválidos.");
        if (!controller.signal.aborted) setIncidents(payload.incidencias);
      } catch (loadError) {
        if (!controller.signal.aborted) setError(loadError instanceof Error ? loadError.message : "Error al cargar el reporte.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void loadReport();
    return () => controller.abort();
  }, [initialized, range?.inicio, range?.fin, reloadKey]);
  const filteredIncidents = useMemo(() => {
    const value = search.toLocaleLowerCase("es-GT").trim();
    return incidents.filter((item) => {
      const matchesSearch = !value || item.title.toLocaleLowerCase("es-GT").includes(value) || item.property.toLocaleLowerCase("es-GT").includes(value) || item.category.toLocaleLowerCase("es-GT").includes(value);
      return matchesSearch && (status === "Todos" || item.status === status);
    });
  }, [incidents, search, status]);
  const summary = useMemo(() => calculateSummary(filteredIncidents), [filteredIncidents]);
  async function handleExportPDF() {
    if (!range || loading || exporting || error) return;
    setExporting(true);
    try {
      await exportToPDF(filteredIncidents, summary, range.inicio, range.fin);
    } catch (exportError) {
      console.error("Error al exportar PDF:", exportError);
      window.alert("No se pudo generar el reporte PDF.");
    } finally {
      setExporting(false);
    }
  }
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link href="/reportes" className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-800">
              <ArrowLeft size={17} />
              Volver a reportes
            </Link>
            <h1 className="text-2xl font-semibold text-slate-900">Reporte de incidencias</h1>
            <p className="mt-1 text-sm text-slate-500">Consulta las incidencias registradas y su estado de atención.</p>
          </div>
          <button type="button" onClick={() => void handleExportPDF()} disabled={loading || exporting || !range || Boolean(error)} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
            <FileDown size={18} />
            {exporting ? "Generando PDF..." : "Exportar PDF"}
          </button>
        </div>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full sm:max-w-xs">
              <label htmlFor="period" className="mb-2 block text-sm font-medium text-slate-700">Período</label>
              <select id="period" value={period} onChange={(event) => setPeriod(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400">
                <option value="current-month">Este mes</option>
                <option value="previous-month">Mes anterior</option>
                <option value="current-year">Este año</option>
                <option value="custom">Personalizado</option>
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
                <input id="endDate" type="date" min={startDate || undefined} value={endDate} onChange={(event) => setEndDate(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400" />
              </div>
              {!range && <p className="text-sm text-amber-700 sm:col-span-2">Selecciona un rango de fechas válido para generar el reporte.</p>}
            </div>
          )}
        </section>
        {error && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{error}</span>
            <button type="button" onClick={() => setReloadKey((current) => current + 1)} className="font-medium underline">Reintentar</button>
          </div>
        )}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard label="Total de incidencias" value={loading ? "..." : String(summary.total)} icon={<AlertCircle size={21} />} />
          <SummaryCard label="Abiertas" value={loading ? "..." : String(summary.open)} icon={<Clock3 size={21} />} />
          <SummaryCard label="En progreso" value={loading ? "..." : String(summary.inProgress)} icon={<Wrench size={21} />} />
          <SummaryCard label="Resueltas" value={loading ? "..." : String(summary.resolved)} icon={<CheckCircle2 size={21} />} />
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid gap-4 md:grid-cols-[1fr_220px]">
            <div className="relative">
              <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="text" placeholder="Buscar por incidencia, propiedad o categoría..." value={search} onChange={(event) => setSearch(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400" />
            </div>
            <select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filtrar por estado" className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400">
              <option value="Todos">Todos</option>
              <option value="Abierta">Abierta</option>
              <option value="En progreso">En progreso</option>
              <option value="Resuelta">Resuelta</option>
            </select>
          </div>
        </section>
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-900">Incidencias registradas</h2>
            <span className="text-sm text-slate-500">{loading ? "Cargando..." : `${filteredIncidents.length} resultado${filteredIncidents.length !== 1 ? "s" : ""}`}</span>
          </div>
          {loading ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">Cargando incidencias...</div>
          ) : error ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">No fue posible mostrar las incidencias.</div>
          ) : filteredIncidents.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Search size={32} className="mx-auto mb-3 text-slate-300" />
              <p className="font-medium text-slate-700">No encontramos incidencias</p>
              <p className="mt-1 text-sm text-slate-500">Intenta cambiar el período o los filtros de búsqueda.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-3">Incidencia</th>
                    <th className="px-5 py-3">Propiedad / Área</th>
                    <th className="px-5 py-3">Categoría</th>
                    <th className="px-5 py-3">Fecha</th>
                    <th className="px-5 py-3">Prioridad</th>
                    <th className="px-5 py-3">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredIncidents.map((item) => (
                    <tr key={item.id} className="text-sm transition hover:bg-slate-50">
                      <td className="px-5 py-4 font-medium text-slate-900">{item.title}</td>
                      <td className="px-5 py-4 text-slate-700">{item.property}</td>
                      <td className="px-5 py-4 text-slate-700">{item.category}</td>
                      <td className="px-5 py-4 text-slate-600">{formatDate(item.date)}</td>
                      <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${getPriorityClasses(item.priority)}`}>{item.priority}</span></td>
                      <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClasses(item.status)}`}>{item.status}</span></td>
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
