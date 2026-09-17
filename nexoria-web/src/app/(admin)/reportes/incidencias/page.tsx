"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileDown,
  FileSpreadsheet,
  FileText,
  Search,
  Wrench,
} from "lucide-react";

const incidents = [
  {
    id: 1,
    title: "Fuga de agua",
    property: "A-01",
    category: "Plomería",
    date: "2026-09-03",
    status: "Resuelta",
    priority: "Alta",
  },
  {
    id: 2,
    title: "Lámpara dañada en pasillo",
    property: "Área común",
    category: "Electricidad",
    date: "2026-09-06",
    status: "En progreso",
    priority: "Media",
  },
  {
    id: 3,
    title: "Portón de ingreso no cierra correctamente",
    property: "Garita",
    category: "Accesos",
    date: "2026-09-08",
    status: "Abierta",
    priority: "Alta",
  },
  {
    id: 4,
    title: "Daño en juego infantil",
    property: "Área común",
    category: "Mantenimiento",
    date: "2026-09-10",
    status: "En progreso",
    priority: "Media",
  },
  {
    id: 5,
    title: "Filtración en techo",
    property: "B-05",
    category: "Infraestructura",
    date: "2026-09-12",
    status: "Abierta",
    priority: "Alta",
  },
  {
    id: 6,
    title: "Reparación de tomacorriente",
    property: "C-02",
    category: "Electricidad",
    date: "2026-09-14",
    status: "Resuelta",
    priority: "Baja",
  },
];

type Incident = (typeof incidents)[number];

type Summary = {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
};

export default function IncidentsReportPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Todos");
  const [period, setPeriod] = useState("current-month");
  const [exportOpen, setExportOpen] = useState(false);

  const exportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        exportRef.current &&
        !exportRef.current.contains(event.target as Node)
      ) {
        setExportOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const filteredIncidents = useMemo(() => {
    const value = search.toLowerCase().trim();

    return incidents.filter((incident) => {
      const matchesSearch =
        !value ||
        incident.title.toLowerCase().includes(value) ||
        incident.property.toLowerCase().includes(value) ||
        incident.category.toLowerCase().includes(value);

      const matchesStatus =
        status === "Todos" || incident.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [search, status]);

  const summary = useMemo(
    () => calculateSummary(filteredIncidents),
    [filteredIncidents]
  );

  async function handleExportPDF() {
    setExportOpen(false);

    try {
      await exportToPDF(filteredIncidents, summary, period);
    } catch (error) {
      console.error("Error al exportar PDF:", error);
    }
  }

  async function handleExportExcel() {
    setExportOpen(false);

    try {
      await exportToExcel(filteredIncidents, summary, period);
    } catch (error) {
      console.error("Error al exportar Excel:", error);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Encabezado */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              href="/reportes"
              className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-800"
            >
              <ArrowLeft size={17} />
              Volver a reportes
            </Link>

            <h1 className="text-2xl font-semibold text-slate-900">
              Reporte de incidencias
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Consulta las incidencias registradas y su estado de atención.
            </p>
          </div>

          {/* Exportar */}
          <div ref={exportRef} className="relative">
            <button
              type="button"
              onClick={() => setExportOpen((current) => !current)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 sm:w-auto"
            >
              <FileDown size={18} />
              Exportar
            </button>

            {exportOpen && (
              <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                <button
                  type="button"
                  onClick={handleExportPDF}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-700 transition hover:bg-slate-50"
                >
                  <FileText size={18} className="text-slate-500" />

                  <div>
                    <p className="font-medium">Exportar como PDF</p>
                    <p className="text-xs text-slate-400">
                      Reporte listo para imprimir
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={handleExportExcel}
                  className="flex w-full items-center gap-3 border-t border-slate-100 px-4 py-3 text-left text-sm text-slate-700 transition hover:bg-slate-50"
                >
                  <FileSpreadsheet
                    size={18}
                    className="text-slate-500"
                  />

                  <div>
                    <p className="font-medium">Exportar como Excel</p>
                    <p className="text-xs text-slate-400">
                      Archivo de datos .xlsx
                    </p>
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
              <label
                htmlFor="period"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Período
              </label>

              <select
                id="period"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
              >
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
                <label
                  htmlFor="startDate"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Fecha inicial
                </label>

                <input
                  id="startDate"
                  type="date"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                />
              </div>

              <div>
                <label
                  htmlFor="endDate"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Fecha final
                </label>

                <input
                  id="endDate"
                  type="date"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                />
              </div>
            </div>
          )}
        </section>

        {/* Resumen */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            label="Total de incidencias"
            value={summary.total.toString()}
            icon={<AlertCircle size={21} />}
          />

          <SummaryCard
            label="Abiertas"
            value={summary.open.toString()}
            icon={<Clock3 size={21} />}
          />

          <SummaryCard
            label="En progreso"
            value={summary.inProgress.toString()}
            icon={<Wrench size={21} />}
          />

          <SummaryCard
            label="Resueltas"
            value={summary.resolved.toString()}
            icon={<CheckCircle2 size={21} />}
          />
        </section>

        {/* Filtros */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid gap-4 md:grid-cols-[1fr_220px]">
            <div className="relative">
              <Search
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                placeholder="Buscar por incidencia, propiedad o categoría..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
              />
            </div>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
            >
              <option>Todos</option>
              <option>Abierta</option>
              <option>En progreso</option>
              <option>Resuelta</option>
            </select>
          </div>
        </section>

        {/* Detalle */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-900">
              Incidencias registradas
            </h2>

            <span className="text-sm text-slate-500">
              {filteredIncidents.length} resultado
              {filteredIncidents.length !== 1 ? "s" : ""}
            </span>
          </div>

          {filteredIncidents.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Search size={32} className="mx-auto mb-3 text-slate-300" />

              <p className="font-medium text-slate-700">
                No encontramos incidencias
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Intenta cambiar los filtros de búsqueda.
              </p>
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
                  {filteredIncidents.map((incident) => (
                    <tr
                      key={incident.id}
                      className="text-sm transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-medium text-slate-900">
                        {incident.title}
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {incident.property}
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {incident.category}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(incident.date)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${getPriorityClasses(
                            incident.priority
                          )}`}
                        >
                          {incident.priority}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClasses(
                            incident.status
                          )}`}
                        >
                          {incident.status}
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

function SummaryCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{label}</p>

          <p className="mt-1 text-2xl font-semibold text-slate-900">
            {value}
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          {icon}
        </div>
      </div>
    </div>
  );
}

function calculateSummary(data: Incident[]): Summary {
  return {
    total: data.length,

    open: data.filter(
      (incident) => incident.status === "Abierta"
    ).length,

    inProgress: data.filter(
      (incident) => incident.status === "En progreso"
    ).length,

    resolved: data.filter(
      (incident) => incident.status === "Resuelta"
    ).length,
  };
}

function getStatusClasses(status: string) {
  switch (status) {
    case "Abierta":
      return "bg-red-50 text-red-700";

    case "En progreso":
      return "bg-amber-50 text-amber-700";

    case "Resuelta":
      return "bg-emerald-50 text-emerald-700";

    default:
      return "bg-slate-100 text-slate-600";
  }
}

function getPriorityClasses(priority: string) {
  switch (priority) {
    case "Alta":
      return "bg-red-50 text-red-700";

    case "Media":
      return "bg-amber-50 text-amber-700";

    case "Baja":
      return "bg-blue-50 text-blue-700";

    default:
      return "bg-slate-100 text-slate-600";
  }
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("es-GT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

function getPeriodDescription(period: string) {
  switch (period) {
    case "current-month":
      return "Información correspondiente al mes actual.";

    case "previous-month":
      return "Información correspondiente al mes anterior.";

    case "current-year":
      return "Información acumulada del año actual.";

    case "custom":
      return "Selecciona el rango de fechas que deseas consultar.";

    default:
      return "";
  }
}

function getPeriodLabel(period: string) {
  switch (period) {
    case "current-month":
      return "Este mes";

    case "previous-month":
      return "Mes anterior";

    case "current-year":
      return "Este año";

    case "custom":
      return "Período personalizado";

    default:
      return "Período seleccionado";
  }
}

function getGeneratedDate() {
  return new Intl.DateTimeFormat("es-GT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date());
}

async function exportToPDF(
  data: Incident[],
  summary: Summary,
  period: string
) {
  const { jsPDF } = await import("jspdf");
  const autoTableModule = await import("jspdf-autotable");
  const autoTable = autoTableModule.default;

  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  // Encabezado
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("NEXORIA", 14, 18);

  doc.setFontSize(16);
  doc.text("Reporte de incidencias", 14, 28);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  doc.text(`Período: ${getPeriodLabel(period)}`, 14, 36);
  doc.text(`Generado: ${getGeneratedDate()}`, 14, 42);

  doc.setDrawColor(203, 213, 225);
  doc.line(14, 47, pageWidth - 14, 47);

  // Resumen
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Resumen de incidencias", 14, 57);

  autoTable(doc, {
    startY: 62,

    head: [
      [
        "Total de incidencias",
        "Abiertas",
        "En progreso",
        "Resueltas",
      ],
    ],

    body: [
      [
        summary.total.toString(),
        summary.open.toString(),
        summary.inProgress.toString(),
        summary.resolved.toString(),
      ],
    ],

    theme: "grid",

    styles: {
      font: "helvetica",
      fontSize: 10,
      cellPadding: 4,
      textColor: [51, 65, 85],
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
      halign: "center",
    },

    headStyles: {
      fillColor: [241, 245, 249],
      textColor: [51, 65, 85],
      fontStyle: "bold",
    },

    bodyStyles: {
      fillColor: [255, 255, 255],
      fontStyle: "bold",
    },

    margin: {
      left: 14,
      right: 14,
    },
  });

  const summaryTableEnd =
    (doc as any).lastAutoTable?.finalY ?? 82;

  // Detalle
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);

  doc.text(
    "Incidencias registradas",
    14,
    summaryTableEnd + 12
  );

  autoTable(doc, {
    startY: summaryTableEnd + 17,

    head: [
      [
        "Incidencia",
        "Propiedad / Área",
        "Categoría",
        "Fecha",
        "Prioridad",
        "Estado",
      ],
    ],

    body: data.map((incident) => [
      incident.title,
      incident.property,
      incident.category,
      formatDate(incident.date),
      incident.priority,
      incident.status,
    ]),

    theme: "striped",

    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 3.5,
      textColor: [51, 65, 85],
      lineColor: [226, 232, 240],
      lineWidth: 0.15,
    },

    headStyles: {
      fillColor: [51, 65, 85],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },

    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },

    columnStyles: {
      0: { cellWidth: 72 },
      1: { cellWidth: 45 },
      2: { cellWidth: 42 },
      3: { cellWidth: 38 },
      4: { cellWidth: 32, halign: "center" },
      5: { cellWidth: 35, halign: "center" },
    },

    margin: {
      left: 14,
      right: 14,
      bottom: 16,
    },

    didDrawPage: () => {
      const pageHeight = doc.internal.pageSize.getHeight();

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);

      doc.text(
        "NEXORIA - Reporte de incidencias",
        14,
        pageHeight - 7
      );

      doc.text(
        `Página ${doc.getNumberOfPages()}`,
        pageWidth - 14,
        pageHeight - 7,
        {
          align: "right",
        }
      );
    },
  });

  doc.save("reporte-incidencias.pdf");
}

async function exportToExcel(
  data: Incident[],
  summary: Summary,
  period: string
) {
  const XLSX = await import("xlsx");

  const workbook = XLSX.utils.book_new();

  // Hoja 1: Resumen
  const summaryData = [
    ["NEXORIA"],
    ["Reporte de incidencias"],
    [],
    ["Período", getPeriodLabel(period)],
    ["Fecha de generación", getGeneratedDate()],
    [],
    ["Resumen de incidencias"],
    [],
    ["Concepto", "Cantidad"],
    ["Total de incidencias", summary.total],
    ["Abiertas", summary.open],
    ["En progreso", summary.inProgress],
    ["Resueltas", summary.resolved],
  ];

  const summarySheet =
    XLSX.utils.aoa_to_sheet(summaryData);

  summarySheet["!cols"] = [
    { wch: 25 },
    { wch: 20 },
  ];

  summarySheet["!merges"] = [
    XLSX.utils.decode_range("A1:B1"),
    XLSX.utils.decode_range("A2:B2"),
    XLSX.utils.decode_range("A7:B7"),
  ];

  XLSX.utils.book_append_sheet(
    workbook,
    summarySheet,
    "Resumen"
  );

  // Hoja 2: Incidencias
  const incidentsData = data.map((incident) => ({
    Incidencia: incident.title,
    "Propiedad / Área": incident.property,
    Categoría: incident.category,
    Fecha: formatDate(incident.date),
    Prioridad: incident.priority,
    Estado: incident.status,
  }));

  const incidentsSheet =
    XLSX.utils.json_to_sheet(incidentsData);

  incidentsSheet["!cols"] = [
    { wch: 40 },
    { wch: 22 },
    { wch: 22 },
    { wch: 18 },
    { wch: 15 },
    { wch: 18 },
  ];

  if (data.length > 0) {
    incidentsSheet["!autofilter"] = {
      ref: `A1:F${data.length + 1}`,
    };
  }

  XLSX.utils.book_append_sheet(
    workbook,
    incidentsSheet,
    "Incidencias"
  );

  XLSX.writeFile(
    workbook,
    "reporte-incidencias.xlsx"
  );
}