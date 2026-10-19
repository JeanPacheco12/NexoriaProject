
"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarCheck, CalendarDays, CircleDollarSign, FileDown, Search, XCircle } from "lucide-react";
type Reservation = {
  id: number;
  amenity: string;
  resident: string;
  property: string;
  date: string;
  startTime: string;
  endTime: string;
  cost: number;
  status: string;
};
type Summary = {
  totalReservations: number;
  confirmed: number;
  cancelled: number;
  rejected: number;
  estimatedIncome: number;
};
type ReportResponse = {
  periodo: { inicio: string; fin: string };
  resumen: Summary;
  reservaciones: Reservation[];
};
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
function dateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
function getDateRange(period: string, startDate: string, endDate: string) {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  if (period === "current-month") {
    return { inicio: dateString(new Date(year, month, 1)), fin: dateString(new Date(year, month + 1, 0)) };
  }
  if (period === "previous-month") {
    return { inicio: dateString(new Date(year, month - 1, 1)), fin: dateString(new Date(year, month, 0)) };
  }
  if (period === "current-year") {
    return { inicio: `${year}-01-01`, fin: `${year}-12-31` };
  }
  return { inicio: startDate, fin: endDate };
}
function formatCurrency(amount: number) {
  return new Intl.NumberFormat("es-GT", { style: "currency", currency: "GTQ", minimumFractionDigits: 2 }).format(amount);
}
function formatDate(value: string) {
  const parts = value.split("-").map(Number);
  if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part))) return value;
  return new Intl.DateTimeFormat("es-GT", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(parts[0], parts[1] - 1, parts[2])));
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
function calculateSummary(data: Reservation[]): Summary {
  const confirmed = data.filter((item) => item.status === "Confirmada");
  return {
    totalReservations: data.length,
    confirmed: confirmed.length,
    cancelled: data.filter((item) => item.status === "Cancelada").length,
    rejected: data.filter((item) => item.status === "Rechazada").length,
    estimatedIncome: confirmed.reduce((sum, item) => sum + item.cost, 0),
  };
}
function getStatusClasses(status: string) {
  switch (status) {
    case "Confirmada": return "bg-emerald-50 text-emerald-700";
    case "Pendiente": return "bg-amber-50 text-amber-700";
    case "Cancelada": return "bg-red-50 text-red-700";
    case "Rechazada": return "bg-orange-50 text-orange-700";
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
async function exportToPDF(data: Reservation[], summary: Summary, inicio: string, fin: string) {
  const [{ jsPDF }, autoTableModule] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const autoTable = autoTableModule.default;
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const generatedDate = new Intl.DateTimeFormat("es-GT", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date());
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("NEXORIA", 14, 18);
  doc.setFontSize(16);
  doc.text("Reporte de amenidades", 14, 28);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Período: ${formatDate(inicio)} al ${formatDate(fin)}`, 14, 36);
  doc.text(`Generado: ${generatedDate}`, 14, 42);
  doc.setDrawColor(203, 213, 225);
  doc.line(14, 47, pageWidth - 14, 47);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Resumen de amenidades", 14, 57);
  autoTable(doc, {
    startY: 62,
    head: [["Total de reservas", "Confirmadas", "Canceladas", "Rechazadas", "Ingresos estimados"]],
    body: [[String(summary.totalReservations), String(summary.confirmed), String(summary.cancelled), String(summary.rejected), formatCurrency(summary.estimatedIncome)]],
    theme: "grid",
    styles: { font: "helvetica", fontSize: 9, cellPadding: 4, textColor: [51, 65, 85], lineColor: [226, 232, 240], lineWidth: 0.2, halign: "center" },
    headStyles: { fillColor: [241, 245, 249], textColor: [51, 65, 85], fontStyle: "bold" },
    margin: { left: 14, right: 14 },
  });
  const summaryEnd = (doc as typeof doc & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 82;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Reservaciones de amenidades", 14, summaryEnd + 12);
  autoTable(doc, {
    startY: summaryEnd + 17,
    head: [["Amenidad", "Residente", "Propiedad", "Fecha", "Horario", "Costo configurado", "Estado"]],
    body: data.map((item) => [item.amenity, item.resident, item.property, formatDate(item.date), `${item.startTime} - ${item.endTime}`, formatCurrency(item.cost), item.status]),
    theme: "striped",
    styles: { font: "helvetica", fontSize: 8, cellPadding: 3, textColor: [51, 65, 85], lineColor: [226, 232, 240], lineWidth: 0.15 },
    headStyles: { fillColor: [51, 65, 85], textColor: [255, 255, 255], fontStyle: "bold" },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 14, right: 14, bottom: 18 },
    didDrawPage: () => {
      const pageHeight = doc.internal.pageSize.getHeight();
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text("NEXORIA - Reporte de amenidades | Importes estimados, no pagos comprobados", 14, pageHeight - 7);
      doc.text(`Página ${doc.getNumberOfPages()}`, pageWidth - 14, pageHeight - 7, { align: "right" });
    },
  });
  doc.save(`reporte-amenidades-${inicio}-${fin}.pdf`);
}
export default function AmenitiesReportPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Todos");
  const [period, setPeriod] = useState("current-month");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);
  const range = useMemo(() => getDateRange(period, startDate, endDate), [period, startDate, endDate]);
  const validRange = Boolean(range.inicio && range.fin && range.inicio <= range.fin);
  useEffect(() => {
    if (!validRange) {
      setReservations([]);
      setLoading(false);
      setError("");
      return;
    }
    const controller = new AbortController();
    async function loadReservations() {
      setLoading(true);
      setError("");
      setReservations([]);
      try {
        const params = new URLSearchParams({ inicio: range.inicio, fin: range.fin });
        const response = await fetch(`${API_URL}/api/reportes/amenidades?${params}`, { credentials: "include", cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error(`No fue posible consultar las reservaciones (${response.status}).`);
        const data: ReportResponse = await response.json();
        if (!Array.isArray(data.reservaciones)) throw new Error("El servidor devolvió una respuesta inesperada.");
        if (!controller.signal.aborted) setReservations(data.reservaciones);
      } catch (err) {
        if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Ocurrió un error al cargar el reporte.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void loadReservations();
    return () => controller.abort();
  }, [range.inicio, range.fin, validRange]);
  const filteredReservations = useMemo(() => {
    const value = search.toLowerCase().trim();
    return reservations.filter((item) => {
      const matchesSearch = !value || item.amenity.toLowerCase().includes(value) || item.resident.toLowerCase().includes(value) || item.property.toLowerCase().includes(value);
      return matchesSearch && (status === "Todos" || item.status === status);
    });
  }, [reservations, search, status]);
  const summary = useMemo(() => calculateSummary(filteredReservations), [filteredReservations]);
  async function handleExportPDF() {
    if (loading || error || !validRange || exporting) return;
    setExporting(true);
    try {
      await exportToPDF(filteredReservations, summary, range.inicio, range.fin);
    } catch (err) {
      console.error("Error al exportar PDF:", err);
      window.alert("No se pudo generar el PDF. Intenta nuevamente.");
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
            <h1 className="text-2xl font-semibold text-slate-900">Reporte de amenidades</h1>
            <p className="mt-1 text-sm text-slate-500">Consulta las reservaciones y el uso de las amenidades del residencial.</p>
          </div>
          <button type="button" onClick={handleExportPDF} disabled={loading || Boolean(error) || !validRange || exporting} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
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
              {!validRange && <p className="text-sm text-amber-700 sm:col-span-2">Selecciona un rango válido para consultar las reservaciones.</p>}
            </div>
          )}
        </section>
        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">{error}</div>
        )}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard label="Total de reservas" value={loading ? "..." : String(summary.totalReservations)} icon={<CalendarDays size={21} />} />
          <SummaryCard label="Confirmadas" value={loading ? "..." : String(summary.confirmed)} icon={<CalendarCheck size={21} />} />
          <SummaryCard label="Canceladas / Rechazadas" value={loading ? "..." : `${summary.cancelled} / ${summary.rejected}`} icon={<XCircle size={21} />} />
          <SummaryCard label="Ingresos estimados" value={loading ? "..." : formatCurrency(summary.estimatedIncome)} icon={<CircleDollarSign size={21} />} />
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid gap-4 md:grid-cols-[1fr_220px]">
            <div className="relative">
              <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="text" placeholder="Buscar por amenidad, residente o propiedad..." value={search} onChange={(event) => setSearch(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400" />
            </div>
            <select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400" aria-label="Filtrar por estado">
              <option value="Todos">Todos</option>
              <option value="Confirmada">Confirmada</option>
              <option value="Pendiente">Pendiente</option>
              <option value="Rechazada">Rechazada</option>
              <option value="Cancelada">Cancelada</option>
            </select>
          </div>
        </section>
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-900">Reservaciones de amenidades</h2>
            <span className="text-sm text-slate-500">{loading ? "Cargando..." : `${filteredReservations.length} resultado${filteredReservations.length !== 1 ? "s" : ""}`}</span>
          </div>
          {loading ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">Cargando reservaciones...</div>
          ) : error ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">No fue posible mostrar las reservaciones.</div>
          ) : filteredReservations.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Search size={32} className="mx-auto mb-3 text-slate-300" />
              <p className="font-medium text-slate-700">No encontramos reservaciones</p>
              <p className="mt-1 text-sm text-slate-500">Intenta cambiar los filtros de búsqueda o el período seleccionado.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-3">Amenidad</th>
                    <th className="px-5 py-3">Residente</th>
                    <th className="px-5 py-3">Propiedad</th>
                    <th className="px-5 py-3">Fecha</th>
                    <th className="px-5 py-3">Horario</th>
                    <th className="px-5 py-3">Costo</th>
                    <th className="px-5 py-3">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredReservations.map((item) => (
                    <tr key={item.id} className="text-sm transition hover:bg-slate-50">
                      <td className="px-5 py-4 font-medium text-slate-900">{item.amenity}</td>
                      <td className="px-5 py-4 text-slate-700">{item.resident}</td>
                      <td className="px-5 py-4 text-slate-700">{item.property}</td>
                      <td className="px-5 py-4 text-slate-600">{formatDate(item.date)}</td>
                      <td className="px-5 py-4 text-slate-600">{item.startTime} - {item.endTime}</td>
                      <td className="px-5 py-4 font-medium text-slate-900">{formatCurrency(item.cost)}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClasses(item.status)}`}>{item.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <p className="text-xs text-slate-500">Los importes corresponden al costo configurado actualmente para cada amenidad. No representan necesariamente pagos recibidos ni tarifas históricas.</p>
      </div>
    </main>
  );
}
