"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  FileDown,
  FileSpreadsheet,
  FileText,
  Home,
  Search,
  UserRound,
  UsersRound,
} from "lucide-react";

const properties = [
  {
    id: 1,
    property: "A-01",
    resident: "Carlos López",
    residentType: "Propietario",
    phone: "5555-1234",
    status: "Ocupada",
  },
  {
    id: 2,
    property: "A-02",
    resident: "Ana Martínez",
    residentType: "Inquilino",
    phone: "5555-2345",
    status: "Ocupada",
  },
  {
    id: 3,
    property: "A-03",
    resident: null,
    residentType: null,
    phone: null,
    status: "Disponible",
  },
  {
    id: 4,
    property: "B-04",
    resident: "Luis Herrera",
    residentType: "Propietario",
    phone: "5555-3456",
    status: "Ocupada",
  },
  {
    id: 5,
    property: "B-05",
    resident: "María García",
    residentType: "Propietario",
    phone: "5555-4567",
    status: "Ocupada",
  },
  {
    id: 6,
    property: "B-06",
    resident: null,
    residentType: null,
    phone: null,
    status: "Disponible",
  },
  {
    id: 7,
    property: "C-02",
    resident: "José Ramírez",
    residentType: "Inquilino",
    phone: "5555-5678",
    status: "Ocupada",
  },
  {
    id: 8,
    property: "C-04",
    resident: "Sofía Hernández",
    residentType: "Propietario",
    phone: "5555-6789",
    status: "Ocupada",
  },
];

type PropertyRecord = (typeof properties)[number];

type Summary = {
  totalProperties: number;
  occupied: number;
  available: number;
  residents: number;
};

export default function ResidentsReportPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Todas");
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

  const filteredProperties = useMemo(() => {
    const value = search.toLowerCase().trim();

    return properties.filter((item) => {
      const matchesSearch =
        !value ||
        item.property.toLowerCase().includes(value) ||
        item.resident?.toLowerCase().includes(value) ||
        item.residentType?.toLowerCase().includes(value);

      const matchesStatus =
        status === "Todas" || item.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [search, status]);

  const summary = useMemo(
    () => calculateSummary(filteredProperties),
    [filteredProperties]
  );

  async function handleExportPDF() {
    setExportOpen(false);

    try {
      await exportToPDF(filteredProperties, summary, period);
    } catch (error) {
      console.error("Error al exportar PDF:", error);
    }
  }

  async function handleExportExcel() {
    setExportOpen(false);

    try {
      await exportToExcel(filteredProperties, summary, period);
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
              Reporte de residentes y propiedades
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Consulta la ocupación de propiedades y los residentes registrados.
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
            label="Propiedades"
            value={summary.totalProperties.toString()}
            icon={<Building2 size={21} />}
          />

          <SummaryCard
            label="Ocupadas"
            value={summary.occupied.toString()}
            icon={<Home size={21} />}
          />

          <SummaryCard
            label="Disponibles"
            value={summary.available.toString()}
            icon={<UserRound size={21} />}
          />

          <SummaryCard
            label="Residentes"
            value={summary.residents.toString()}
            icon={<UsersRound size={21} />}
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
                placeholder="Buscar por propiedad, residente o tipo..."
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
              <option>Todas</option>
              <option>Ocupada</option>
              <option>Disponible</option>
            </select>
          </div>
        </section>

        {/* Detalle */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-900">
              Residentes y propiedades
            </h2>

            <span className="text-sm text-slate-500">
              {filteredProperties.length} resultado
              {filteredProperties.length !== 1 ? "s" : ""}
            </span>
          </div>

          {filteredProperties.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Search size={32} className="mx-auto mb-3 text-slate-300" />

              <p className="font-medium text-slate-700">
                No encontramos propiedades
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Intenta cambiar los filtros de búsqueda.
              </p>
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
                    <tr
                      key={item.id}
                      className="text-sm transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-medium text-slate-900">
                        {item.property}
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {item.resident ?? "Sin residente"}
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {item.residentType ?? "—"}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {item.phone ?? "—"}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            item.status === "Ocupada"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-blue-50 text-blue-700"
                          }`}
                        >
                          {item.status}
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

function calculateSummary(data: PropertyRecord[]): Summary {
  return {
    totalProperties: data.length,

    occupied: data.filter(
      (item) => item.status === "Ocupada"
    ).length,

    available: data.filter(
      (item) => item.status === "Disponible"
    ).length,

    residents: data.filter(
      (item) => item.resident !== null
    ).length,
  };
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
  data: PropertyRecord[],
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
  doc.text("Reporte de residentes y propiedades", 14, 28);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  doc.text(`Período: ${getPeriodLabel(period)}`, 14, 36);
  doc.text(`Generado: ${getGeneratedDate()}`, 14, 42);

  doc.setDrawColor(203, 213, 225);
  doc.line(14, 47, pageWidth - 14, 47);

  // Resumen
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Resumen administrativo", 14, 57);

  autoTable(doc, {
    startY: 62,

    head: [
      [
        "Propiedades",
        "Ocupadas",
        "Disponibles",
        "Residentes",
      ],
    ],

    body: [
      [
        summary.totalProperties.toString(),
        summary.occupied.toString(),
        summary.available.toString(),
        summary.residents.toString(),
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
    "Residentes y propiedades",
    14,
    summaryTableEnd + 12
  );

  autoTable(doc, {
    startY: summaryTableEnd + 17,

    head: [
      [
        "Propiedad",
        "Residente",
        "Tipo",
        "Teléfono",
        "Estado",
      ],
    ],

    body: data.map((item) => [
      item.property,
      item.resident ?? "Sin residente",
      item.residentType ?? "—",
      item.phone ?? "—",
      item.status,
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
      0: { cellWidth: 42, halign: "center" },
      1: { cellWidth: 70 },
      2: { cellWidth: 48 },
      3: { cellWidth: 52 },
      4: { cellWidth: 42, halign: "center" },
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
        "NEXORIA - Reporte de residentes y propiedades",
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

  doc.save("reporte-residentes-propiedades.pdf");
}

async function exportToExcel(
  data: PropertyRecord[],
  summary: Summary,
  period: string
) {
  const XLSX = await import("xlsx");

  const workbook = XLSX.utils.book_new();

  // Hoja 1: Resumen
  const summaryData = [
    ["NEXORIA"],
    ["Reporte de residentes y propiedades"],
    [],
    ["Período", getPeriodLabel(period)],
    ["Fecha de generación", getGeneratedDate()],
    [],
    ["Resumen administrativo"],
    [],
    ["Concepto", "Cantidad"],
    ["Propiedades", summary.totalProperties],
    ["Ocupadas", summary.occupied],
    ["Disponibles", summary.available],
    ["Residentes", summary.residents],
  ];

  const summarySheet =
    XLSX.utils.aoa_to_sheet(summaryData);

  summarySheet["!cols"] = [
    { wch: 27 },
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

  // Hoja 2: Propiedades
  const propertiesData = data.map((item) => ({
    Propiedad: item.property,
    Residente: item.resident ?? "Sin residente",
    Tipo: item.residentType ?? "—",
    Teléfono: item.phone ?? "—",
    Estado: item.status,
  }));

  const propertiesSheet =
    XLSX.utils.json_to_sheet(propertiesData);

  propertiesSheet["!cols"] = [
    { wch: 16 },
    { wch: 28 },
    { wch: 18 },
    { wch: 20 },
    { wch: 16 },
  ];

  if (data.length > 0) {
    propertiesSheet["!autofilter"] = {
      ref: `A1:E${data.length + 1}`,
    };
  }

  XLSX.utils.book_append_sheet(
    workbook,
    propertiesSheet,
    "Propiedades"
  );

  XLSX.writeFile(
    workbook,
    "reporte-residentes-propiedades.xlsx"
  );
}