
"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Building2, CalendarDays, FileDown, Home, Search, UserRound, UsersRound } from "lucide-react";
type Resident = {
  id: number;
  nombre: string;
  tipo: string | null;
  telefono: string | null;
};
type PropertyRecord = {
  id: number;
  property: string;
  resident: string | null;
  residentType: string | null;
  phone: string | null;
  status: string;
  residents: Resident[];
};
type Summary = {
  totalProperties: number;
  occupied: number;
  available: number;
  residents: number;
  unassigned: number;
};
type ReportResponse = {
  periodo: { inicio: string; fin: string; fecha_corte: string };
  resumen: Summary;
  propiedades: PropertyRecord[];
  residentesSinPropiedad: Resident[];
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
function formatDate(date: string) {
  const value = String(date).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value || "-";
  return new Intl.DateTimeFormat("es-GT", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
}
function getPeriodDescription(period: string) {
  switch (period) {
    case "current-month": return "Ocupación registrada a la fecha actual.";
    case "previous-month": return "Ocupación registrada al cierre del mes anterior.";
    case "current-year": return "Ocupación registrada a la fecha actual.";
    case "custom": return "Selecciona la fecha de corte para consultar la ocupación.";
    default: return "";
  }
}
function getStatusClasses(status: string) {
  return status === "Ocupada" ? "bg-emerald-50 text-emerald-700" : "bg-blue-50 text-blue-700";
}
function calculateSummary(data: PropertyRecord[], unassigned: Resident[]): Summary {
  const uniqueResidents = new Set<number>();
  data.forEach((item) => item.residents.forEach((resident) => uniqueResidents.add(resident.id)));
  unassigned.forEach((resident) => uniqueResidents.add(resident.id));
  return {
    totalProperties: data.length,
    occupied: data.filter((item) => item.status === "Ocupada").length,
    available: data.filter((item) => item.status === "Disponible").length,
    residents: uniqueResidents.size,
    unassigned: unassigned.length,
  };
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
async function exportToPDF(data: PropertyRecord[], unassigned: Resident[], summary: Summary, fechaCorte: string) {
  const [{ jsPDF }, autoTableModule] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const autoTable = autoTableModule.default;
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const generatedDate = new Intl.DateTimeFormat("es-GT", { timeZone: "America/Guatemala", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date());
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("NEXORIA", 14, 18);
  doc.setFontSize(16);
  doc.text("Reporte de residentes y propiedades", 14, 28);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Ocupación al: ${formatDate(fechaCorte)}`, 14, 36);
  doc.text(`Generado: ${generatedDate}`, 14, 42);
  doc.setDrawColor(203, 213, 225);
  doc.line(14, 47, pageWidth - 14, 47);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Resumen administrativo", 14, 57);
  autoTable(doc, {
    startY: 62,
    head: [["Propiedades", "Ocupadas", "Disponibles", "Residentes", "Sin propiedad"]],
    body: [[String(summary.totalProperties), String(summary.occupied), String(summary.available), String(summary.residents), String(summary.unassigned)]],
    theme: "grid",
    styles: { font: "helvetica", fontSize: 10, cellPadding: 4, textColor: [51, 65, 85], lineColor: [226, 232, 240], lineWidth: 0.2, halign: "center" },
    headStyles: { fillColor: [241, 245, 249], textColor: [51, 65, 85], fontStyle: "bold" },
    margin: { left: 14, right: 14 },
  });
  const summaryEnd = (doc as typeof doc & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 82;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Residentes y propiedades", 14, summaryEnd + 12);
  autoTable(doc, {
    startY: summaryEnd + 17,
    head: [["Propiedad", "Residente", "Tipo", "Teléfono", "Estado"]],
    body: data.map((item) => [item.property, item.resident ?? "Sin residente", item.residentType ?? "-", item.phone ?? "-", item.status]),
    theme: "striped",
    styles: { font: "helvetica", fontSize: 9, cellPadding: 3.5, textColor: [51, 65, 85], lineColor: [226, 232, 240], lineWidth: 0.15 },
    headStyles: { fillColor: [51, 65, 85], textColor: [255, 255, 255], fontStyle: "bold" },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 14, right: 14, bottom: 16 },
  });
  const propertyEnd = (doc as typeof doc & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? summaryEnd + 35;
  const pageHeight = doc.internal.pageSize.getHeight();
  if (propertyEnd + 30 > pageHeight - 20) doc.addPage();
  const sectionY = propertyEnd + 14 > pageHeight - 40 ? 20 : propertyEnd + 14;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Residentes sin propiedad asignada", 14, sectionY);
  autoTable(doc, {
    startY: sectionY + 5,
    head: [["Residente", "Tipo", "Teléfono"]],
    body: unassigned.map((item) => [item.nombre, item.tipo ?? "-", item.telefono ?? "-"]),
    theme: "striped",
    styles: { font: "helvetica", fontSize: 9, cellPadding: 3.5, textColor: [51, 65, 85], lineColor: [226, 232, 240], lineWidth: 0.15 },
    headStyles: { fillColor: [51, 65, 85], textColor: [255, 255, 255], fontStyle: "bold" },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 14, right: 14, bottom: 16 },
  });
  const totalPages = doc.getNumberOfPages();
  for (let page = 1; page <= totalPages; page++) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("NEXORIA - Reporte de residentes y propiedades", 14, pageHeight - 7);
    doc.text(`Página ${page} de ${totalPages}`, pageWidth - 14, pageHeight - 7, { align: "right" });
  }
  doc.save(`reporte-residentes-propiedades-${fechaCorte}.pdf`);
}
export default function ResidentsReportPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Todas");
  const [period, setPeriod] = useState("current-month");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [initialized, setInitialized] = useState(false);
  const [properties, setProperties] = useState<PropertyRecord[]>([]);
  const [unassignedResidents, setUnassignedResidents] = useState<Resident[]>([]);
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
      setProperties([]);
      setUnassignedResidents([]);
      setLoading(false);
      setError("");
      return;
    }
    const controller = new AbortController();
    async function loadReport() {
      setLoading(true);
      setError("");
      setProperties([]);
      setUnassignedResidents([]);
      try {
        const params = new URLSearchParams({ inicio: range!.inicio, fin: range!.fin });
        const response = await fetch(`${API_URL}/api/reportes/residentes?${params.toString()}`, { credentials: "include", cache: "no-store", signal: controller.signal });
        const payload: ReportResponse = await response.json();
        if (!response.ok) throw new Error(payload.error || "No se pudo consultar el reporte de residentes.");
        if (!Array.isArray(payload.propiedades) || !Array.isArray(payload.residentesSinPropiedad)) throw new Error("El servidor devolvió datos incompletos.");
        if (!controller.signal.aborted) {
          setProperties(payload.propiedades);
          setUnassignedResidents(payload.residentesSinPropiedad);
        }
      } catch (loadError) {
        if (!controller.signal.aborted) setError(loadError instanceof Error ? loadError.message : "Error al cargar el reporte.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void loadReport();
    return () => controller.abort();
  }, [initialized, range?.inicio, range?.fin, reloadKey]);
  const filteredProperties = useMemo(() => {
    const value = search.toLocaleLowerCase("es-GT").trim();
    return properties.filter((item) => {
      const matchesSearch = !value || item.property.toLocaleLowerCase("es-GT").includes(value) || (item.resident || "").toLocaleLowerCase("es-GT").includes(value) || (item.residentType || "").toLocaleLowerCase("es-GT").includes(value);
      return matchesSearch && (status === "Todas" || item.status === status);
    });
  }, [properties, search, status]);
  const filteredUnassigned = useMemo(() => {
    const value = search.toLocaleLowerCase("es-GT").trim();
    return unassignedResidents.filter((item) => !value || item.nombre.toLocaleLowerCase("es-GT").includes(value) || (item.tipo || "").toLocaleLowerCase("es-GT").includes(value) || (item.telefono || "").includes(value));
  }, [unassignedResidents, search]);
  const summary = useMemo(() => calculateSummary(filteredProperties, filteredUnassigned), [filteredProperties, filteredUnassigned]);
  async function handleExportPDF() {
    if (!range || loading || exporting || error) return;
    setExporting(true);
    try {
      await exportToPDF(filteredProperties, filteredUnassigned, summary, range.fin);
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
            <h1 className="text-2xl font-semibold text-slate-900">Reporte de residentes y propiedades</h1>
            <p className="mt-1 text-sm text-slate-500">Consulta la ocupación de propiedades y los residentes registrados.</p>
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
          <SummaryCard label="Propiedades" value={loading ? "..." : String(summary.totalProperties)} icon={<Building2 size={21} />} />
          <SummaryCard label="Ocupadas" value={loading ? "..." : String(summary.occupied)} icon={<Home size={21} />} />
          <SummaryCard label="Disponibles" value={loading ? "..." : String(summary.available)} icon={<UserRound size={21} />} />
          <SummaryCard label="Residentes" value={loading ? "..." : String(summary.residents)} icon={<UsersRound size={21} />} />
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid gap-4 md:grid-cols-[1fr_220px]">
            <div className="relative">
              <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="text" placeholder="Buscar por propiedad, residente o tipo..." value={search} onChange={(event) => setSearch(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400" />
            </div>
            <select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filtrar por ocupación" className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400">
              <option value="Todas">Todas</option>
              <option value="Ocupada">Ocupada</option>
              <option value="Disponible">Disponible</option>
            </select>
          </div>
        </section>
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-900">Residentes y propiedades</h2>
            <span className="text-sm text-slate-500">{loading ? "Cargando..." : `${filteredProperties.length} resultado${filteredProperties.length !== 1 ? "s" : ""}`}</span>
          </div>
          {loading ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">Cargando residentes y propiedades...</div>
          ) : error ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">No fue posible mostrar el reporte.</div>
          ) : filteredProperties.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Search size={32} className="mx-auto mb-3 text-slate-300" />
              <p className="font-medium text-slate-700">No encontramos propiedades</p>
              <p className="mt-1 text-sm text-slate-500">Intenta cambiar el período o los filtros de búsqueda.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-3">Propiedad</th>
                    <th className="px-5 py-3">Residente</th>
                    <th className="px-5 py-3">Tipo</th>
                    <th className="px-5 py-3">Teléfono</th>
                    <th className="px-5 py-3">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProperties.map((item) => (
                    <tr key={item.id} className="text-sm transition hover:bg-slate-50">
                      <td className="px-5 py-4 font-medium text-slate-900">{item.property}</td>
                      <td className="px-5 py-4 text-slate-700">{item.resident ?? "Sin residente"}</td>
                      <td className="px-5 py-4 text-slate-700">{item.residentType ?? "—"}</td>
                      <td className="px-5 py-4 text-slate-600">{item.phone ?? "—"}</td>
                      <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClasses(item.status)}`}>{item.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="font-semibold text-slate-900">Residentes sin propiedad asignada</h2>
              <p className="mt-1 text-xs text-slate-500">Personas registradas sin una asignación vigente en la fecha de corte.</p>
            </div>
            <span className="text-sm text-slate-500">{loading ? "Cargando..." : `${filteredUnassigned.length} resultado${filteredUnassigned.length !== 1 ? "s" : ""}`}</span>
          </div>
          {loading ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">Cargando residentes...</div>
          ) : error ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">No fue posible mostrar los residentes.</div>
          ) : filteredUnassigned.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <UsersRound size={30} className="mx-auto mb-3 text-slate-300" />
              <p className="text-sm font-medium text-slate-700">No hay residentes sin propiedad para los filtros actuales.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-3">Residente</th>
                    <th className="px-5 py-3">Tipo</th>
                    <th className="px-5 py-3">Teléfono</th>
                    <th className="px-5 py-3">Asignación</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUnassigned.map((item) => (
                    <tr key={item.id} className="text-sm transition hover:bg-slate-50">
                      <td className="px-5 py-4 font-medium text-slate-900">{item.nombre}</td>
                      <td className="px-5 py-4 text-slate-700">{item.tipo ?? "—"}</td>
                      <td className="px-5 py-4 text-slate-600">{item.telefono ?? "—"}</td>
                      <td className="px-5 py-4"><span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">Sin propiedad</span></td>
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
