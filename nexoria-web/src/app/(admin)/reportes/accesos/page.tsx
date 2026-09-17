"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Car,
  DoorOpen,
  FileDown,
  FileSpreadsheet,
  FileText,
  Search,
  UserRound,
  UsersRound,
} from "lucide-react";

const accessRecords = [
  {
    id: 1,
    person: "Carlos López",
    type: "Residente",
    property: "A-01",
    plate: "P-123ABC",
    entry: "2026-09-16T07:15:00",
    exit: null,
  },
  {
    id: 2,
    person: "Andrea Morales",
    type: "Visitante",
    property: "B-04",
    plate: "P-456DEF",
    entry: "2026-09-16T08:10:00",
    exit: "2026-09-16T09:25:00",
  },
  {
    id: 3,
    person: "María García",
    type: "Residente",
    property: "B-05",
    plate: "P-789GHI",
    entry: "2026-09-16T09:40:00",
    exit: null,
  },
  {
    id: 4,
    person: "Fernando Castillo",
    type: "Visitante",
    property: "C-02",
    plate: "M-321JKL",
    entry: "2026-09-16T10:20:00",
    exit: null,
  },
  {
    id: 5,
    person: "José Ramírez",
    type: "Residente",
    property: "C-02",
    plate: "P-654MNO",
    entry: "2026-09-16T11:05:00",
    exit: "2026-09-16T12:15:00",
  },
  {
    id: 6,
    person: "Sofía Hernández",
    type: "Visitante",
    property: "A-02",
    plate: "Sin vehículo",
    entry: "2026-09-16T13:30:00",
    exit: "2026-09-16T14:10:00",
  },
];

type AccessRecord = (typeof accessRecords)[number];

type AccessSummary = {
  totalAccesses: number;
  residentAccesses: number;
  visitorAccesses: number;
  currentlyInside: number;
};

export default function AccessReportPage() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("Todos");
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

  const filteredRecords = useMemo(() => {
    const value = search.toLowerCase().trim();

    return accessRecords.filter((record) => {
      const matchesSearch =
        !value ||
        record.person.toLowerCase().includes(value) ||
        record.property.toLowerCase().includes(value) ||
        record.plate.toLowerCase().includes(value);

      const matchesType =
        type === "Todos" || record.type === type;

      return matchesSearch && matchesType;
    });
  }, [search, type]);

  const summary = calculateSummary(filteredRecords);

  async function handleExportPDF() {
    setExportOpen(false);

    try {
      await exportToPDF(filteredRecords, summary, period);
    } catch (error) {
      console.error("Error al exportar el reporte a PDF:", error);
    }
  }

  async function handleExportExcel() {
    setExportOpen(false);

    try {
      await exportToExcel(filteredRecords, summary, period);
    } catch (error) {
      console.error("Error al exportar el reporte a Excel:", error);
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
              Reporte de accesos
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Consulta los registros de entrada y salida de residentes y
              visitantes.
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
            label="Total de accesos"
            value={summary.totalAccesses.toString()}
            icon={<DoorOpen size={21} />}
          />

          <SummaryCard
            label="Residentes"
            value={summary.residentAccesses.toString()}
            icon={<UserRound size={21} />}
          />

          <SummaryCard
            label="Visitantes"
            value={summary.visitorAccesses.toString()}
            icon={<UsersRound size={21} />}
          />

          <SummaryCard
            label="Actualmente dentro"
            value={summary.currentlyInside.toString()}
            icon={<Car size={21} />}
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
                placeholder="Buscar por persona, propiedad o placa..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
              />
            </div>

            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
            >
              <option>Todos</option>
              <option>Residente</option>
              <option>Visitante</option>
            </select>
          </div>
        </section>

        {/* Detalle */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-900">
              Registros de acceso
            </h2>

            <span className="text-sm text-slate-500">
              {filteredRecords.length} resultado
              {filteredRecords.length !== 1 ? "s" : ""}
            </span>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Search
                size={32}
                className="mx-auto mb-3 text-slate-300"
              />

              <p className="font-medium text-slate-700">
                No encontramos registros
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Intenta cambiar los filtros de búsqueda.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-3">Persona</th>
                    <th className="px-5 py-3">Tipo</th>
                    <th className="px-5 py-3">Propiedad</th>
                    <th className="px-5 py-3">Placa</th>
                    <th className="px-5 py-3">Entrada</th>
                    <th className="px-5 py-3">Salida</th>
                    <th className="px-5 py-3">Estado</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredRecords.map((record) => (
                    <tr
                      key={record.id}
                      className="text-sm transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-medium text-slate-900">
                        {record.person}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            record.type === "Residente"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-violet-50 text-violet-700"
                          }`}
                        >
                          {record.type}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {record.property}
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {record.plate}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDateTime(record.entry)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {record.exit
                          ? formatDateTime(record.exit)
                          : "—"}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            record.exit
                              ? "bg-slate-100 text-slate-600"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {record.exit ? "Salió" : "Dentro"}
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

function calculateSummary(data: AccessRecord[]): AccessSummary {
  return {
    totalAccesses: data.length,

    residentAccesses: data.filter(
      (record) => record.type === "Residente"
    ).length,

    visitorAccesses: data.filter(
      (record) => record.type === "Visitante"
    ).length,

    currentlyInside: data.filter(
      (record) => !record.exit
    ).length,
  };
}

function formatDateTime(date: string) {
  return new Intl.DateTimeFormat("es-GT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

function formatDateTimeForExport(date: string | null) {
  if (!date) {
    return "—";
  }

  return new Intl.DateTimeFormat("es-GT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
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
  data: AccessRecord[],
  summary: AccessSummary,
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
  doc.text("Reporte de accesos", 14, 28);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  doc.text(`Período: ${getPeriodLabel(period)}`, 14, 36);
  doc.text(`Generado: ${getGeneratedDate()}`, 14, 42);

  doc.setDrawColor(203, 213, 225);
  doc.line(14, 47, pageWidth - 14, 47);

  // Resumen
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Resumen de accesos", 14, 57);

  autoTable(doc, {
    startY: 62,

    head: [
      [
        "Total de accesos",
        "Residentes",
        "Visitantes",
        "Actualmente dentro",
      ],
    ],

    body: [
      [
        summary.totalAccesses.toString(),
        summary.residentAccesses.toString(),
        summary.visitorAccesses.toString(),
        summary.currentlyInside.toString(),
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

  // Registros
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);

  doc.text(
    "Registros de acceso",
    14,
    summaryTableEnd + 12
  );

  autoTable(doc, {
    startY: summaryTableEnd + 17,

    head: [
      [
        "Persona",
        "Tipo",
        "Propiedad",
        "Placa",
        "Entrada",
        "Salida",
        "Estado",
      ],
    ],

    body: data.map((record) => [
      record.person,
      record.type,
      record.property,
      record.plate,
      formatDateTimeForExport(record.entry),
      formatDateTimeForExport(record.exit),
      record.exit ? "Salió" : "Dentro",
    ]),

    theme: "striped",

    styles: {
      font: "helvetica",
      fontSize: 8.5,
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
      0: { cellWidth: 43 },
      1: { cellWidth: 28, halign: "center" },
      2: { cellWidth: 27, halign: "center" },
      3: { cellWidth: 34 },
      4: { cellWidth: 48 },
      5: { cellWidth: 48 },
      6: { cellWidth: 27, halign: "center" },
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
        "NEXORIA - Reporte de accesos",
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

  doc.save("reporte-accesos.pdf");
}

async function exportToExcel(
  data: AccessRecord[],
  summary: AccessSummary,
  period: string
) {
  const XLSX = await import("xlsx");

  const workbook = XLSX.utils.book_new();

  // Hoja de resumen
  const summaryData = [
    ["NEXORIA"],
    ["Reporte de accesos"],
    [],
    ["Período", getPeriodLabel(period)],
    ["Fecha de generación", getGeneratedDate()],
    [],
    ["Resumen de accesos"],
    [],
    ["Concepto", "Cantidad"],
    ["Total de accesos", summary.totalAccesses],
    ["Residentes", summary.residentAccesses],
    ["Visitantes", summary.visitorAccesses],
    ["Actualmente dentro", summary.currentlyInside],
  ];

  const summarySheet =
    XLSX.utils.aoa_to_sheet(summaryData);

  summarySheet["!cols"] = [
    { wch: 25 },
    { wch: 22 },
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

  // Hoja de registros
  const recordsData = data.map((record) => ({
    Persona: record.person,
    Tipo: record.type,
    Propiedad: record.property,
    Placa: record.plate,
    Entrada: formatDateTimeForExport(record.entry),
    Salida: formatDateTimeForExport(record.exit),
    Estado: record.exit ? "Salió" : "Dentro",
  }));

  const recordsSheet =
    XLSX.utils.json_to_sheet(recordsData);

  recordsSheet["!cols"] = [
    { wch: 24 },
    { wch: 16 },
    { wch: 14 },
    { wch: 18 },
    { wch: 22 },
    { wch: 22 },
    { wch: 14 },
  ];

  if (data.length > 0) {
    recordsSheet["!autofilter"] = {
      ref: `A1:G${data.length + 1}`,
    };
  }

  XLSX.utils.book_append_sheet(
    workbook,
    recordsSheet,
    "Registros"
  );

  XLSX.writeFile(
    workbook,
    "reporte-accesos.xlsx"
  );
}