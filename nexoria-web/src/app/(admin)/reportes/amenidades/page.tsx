"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarCheck,
  CalendarDays,
  CircleDollarSign,
  FileDown,
  FileSpreadsheet,
  FileText,
  Search,
  XCircle,
} from "lucide-react";

const reservations = [
  {
    id: 1,
    amenity: "Salón social",
    resident: "Carlos López",
    property: "A-01",
    date: "2026-09-05",
    startTime: "18:00",
    endTime: "22:00",
    cost: 350,
    status: "Confirmada",
  },
  {
    id: 2,
    amenity: "Cancha deportiva",
    resident: "Ana Martínez",
    property: "A-02",
    date: "2026-09-08",
    startTime: "15:00",
    endTime: "17:00",
    cost: 100,
    status: "Confirmada",
  },
  {
    id: 3,
    amenity: "Churrasquera",
    resident: "Luis Herrera",
    property: "B-04",
    date: "2026-09-10",
    startTime: "18:00",
    endTime: "21:00",
    cost: 150,
    status: "Pendiente",
  },
  {
    id: 4,
    amenity: "Salón social",
    resident: "María García",
    property: "B-05",
    date: "2026-09-12",
    startTime: "14:00",
    endTime: "18:00",
    cost: 350,
    status: "Cancelada",
  },
  {
    id: 5,
    amenity: "Piscina",
    resident: "José Ramírez",
    property: "C-02",
    date: "2026-09-14",
    startTime: "10:00",
    endTime: "13:00",
    cost: 75,
    status: "Confirmada",
  },
  {
    id: 6,
    amenity: "Churrasquera",
    resident: "Sofía Hernández",
    property: "C-04",
    date: "2026-09-16",
    startTime: "17:00",
    endTime: "20:00",
    cost: 150,
    status: "Confirmada",
  },
];

type Reservation = (typeof reservations)[number];

type Summary = {
  totalReservations: number;
  confirmed: number;
  cancelled: number;
  income: number;
};

export default function AmenitiesReportPage() {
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

  const filteredReservations = useMemo(() => {
    const value = search.toLowerCase().trim();

    return reservations.filter((reservation) => {
      const matchesSearch =
        !value ||
        reservation.amenity.toLowerCase().includes(value) ||
        reservation.resident.toLowerCase().includes(value) ||
        reservation.property.toLowerCase().includes(value);

      const matchesStatus =
        status === "Todos" || reservation.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [search, status]);

  const summary = useMemo(
    () => calculateSummary(filteredReservations),
    [filteredReservations]
  );

  async function handleExportPDF() {
    setExportOpen(false);

    try {
      await exportToPDF(filteredReservations, summary, period);
    } catch (error) {
      console.error("Error al exportar PDF:", error);
    }
  }

  async function handleExportExcel() {
    setExportOpen(false);

    try {
      await exportToExcel(filteredReservations, summary, period);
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
              Reporte de amenidades
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Consulta las reservaciones y el uso de las amenidades del
              residencial.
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
            label="Total de reservas"
            value={summary.totalReservations.toString()}
            icon={<CalendarDays size={21} />}
          />

          <SummaryCard
            label="Confirmadas"
            value={summary.confirmed.toString()}
            icon={<CalendarCheck size={21} />}
          />

          <SummaryCard
            label="Canceladas"
            value={summary.cancelled.toString()}
            icon={<XCircle size={21} />}
          />

          <SummaryCard
            label="Ingresos generados"
            value={formatCurrency(summary.income)}
            icon={<CircleDollarSign size={21} />}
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
                placeholder="Buscar por amenidad, residente o propiedad..."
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
              <option>Confirmada</option>
              <option>Pendiente</option>
              <option>Cancelada</option>
            </select>
          </div>
        </section>

        {/* Detalle */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-900">
              Reservaciones de amenidades
            </h2>

            <span className="text-sm text-slate-500">
              {filteredReservations.length} resultado
              {filteredReservations.length !== 1 ? "s" : ""}
            </span>
          </div>

          {filteredReservations.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Search size={32} className="mx-auto mb-3 text-slate-300" />

              <p className="font-medium text-slate-700">
                No encontramos reservaciones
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
                  {filteredReservations.map((reservation) => (
                    <tr
                      key={reservation.id}
                      className="text-sm transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-medium text-slate-900">
                        {reservation.amenity}
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {reservation.resident}
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {reservation.property}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(reservation.date)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {reservation.startTime} - {reservation.endTime}
                      </td>

                      <td className="px-5 py-4 font-medium text-slate-900">
                        {formatCurrency(reservation.cost)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClasses(
                            reservation.status
                          )}`}
                        >
                          {reservation.status}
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

function calculateSummary(data: Reservation[]): Summary {
  return {
    totalReservations: data.length,

    confirmed: data.filter(
      (reservation) => reservation.status === "Confirmada"
    ).length,

    cancelled: data.filter(
      (reservation) => reservation.status === "Cancelada"
    ).length,

    income: data
      .filter((reservation) => reservation.status === "Confirmada")
      .reduce((total, reservation) => total + reservation.cost, 0),
  };
}

function getStatusClasses(status: string) {
  switch (status) {
    case "Confirmada":
      return "bg-emerald-50 text-emerald-700";

    case "Pendiente":
      return "bg-amber-50 text-amber-700";

    case "Cancelada":
      return "bg-red-50 text-red-700";

    default:
      return "bg-slate-100 text-slate-600";
  }
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("es-GT", {
    style: "currency",
    currency: "GTQ",
    minimumFractionDigits: 2,
  }).format(amount);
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
  data: Reservation[],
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
  doc.text("Reporte de amenidades", 14, 28);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  doc.text(`Período: ${getPeriodLabel(period)}`, 14, 36);
  doc.text(`Generado: ${getGeneratedDate()}`, 14, 42);

  doc.setDrawColor(203, 213, 225);
  doc.line(14, 47, pageWidth - 14, 47);

  // Resumen
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Resumen de amenidades", 14, 57);

  autoTable(doc, {
    startY: 62,

    head: [
      [
        "Total de reservas",
        "Confirmadas",
        "Canceladas",
        "Ingresos generados",
      ],
    ],

    body: [
      [
        summary.totalReservations.toString(),
        summary.confirmed.toString(),
        summary.cancelled.toString(),
        formatCurrency(summary.income),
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

  // Reservaciones
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);

  doc.text(
    "Reservaciones de amenidades",
    14,
    summaryTableEnd + 12
  );

  autoTable(doc, {
    startY: summaryTableEnd + 17,

    head: [
      [
        "Amenidad",
        "Residente",
        "Propiedad",
        "Fecha",
        "Horario",
        "Costo",
        "Estado",
      ],
    ],

    body: data.map((reservation) => [
      reservation.amenity,
      reservation.resident,
      reservation.property,
      formatDate(reservation.date),
      `${reservation.startTime} - ${reservation.endTime}`,
      formatCurrency(reservation.cost),
      reservation.status,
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
      0: { cellWidth: 40 },
      1: { cellWidth: 47 },
      2: { cellWidth: 28, halign: "center" },
      3: { cellWidth: 37 },
      4: { cellWidth: 39, halign: "center" },
      5: { cellWidth: 35, halign: "right" },
      6: { cellWidth: 32, halign: "center" },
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
        "NEXORIA - Reporte de amenidades",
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

  doc.save("reporte-amenidades.pdf");
}

async function exportToExcel(
  data: Reservation[],
  summary: Summary,
  period: string
) {
  const XLSX = await import("xlsx");

  const workbook = XLSX.utils.book_new();

  // Hoja 1: Resumen
  const summaryData = [
    ["NEXORIA"],
    ["Reporte de amenidades"],
    [],
    ["Período", getPeriodLabel(period)],
    ["Fecha de generación", getGeneratedDate()],
    [],
    ["Resumen de amenidades"],
    [],
    ["Concepto", "Valor"],
    ["Total de reservas", summary.totalReservations],
    ["Confirmadas", summary.confirmed],
    ["Canceladas", summary.cancelled],
    ["Ingresos generados", summary.income],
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

  if (summarySheet["B13"]) {
    summarySheet["B13"].z = '"Q"#,##0.00';
  }

  XLSX.utils.book_append_sheet(
    workbook,
    summarySheet,
    "Resumen"
  );

  // Hoja 2: Reservaciones
  const reservationsData = data.map((reservation) => ({
    Amenidad: reservation.amenity,
    Residente: reservation.resident,
    Propiedad: reservation.property,
    Fecha: formatDate(reservation.date),
    Horario: `${reservation.startTime} - ${reservation.endTime}`,
    Costo: reservation.cost,
    Estado: reservation.status,
  }));

  const reservationsSheet =
    XLSX.utils.json_to_sheet(reservationsData);

  reservationsSheet["!cols"] = [
    { wch: 22 },
    { wch: 24 },
    { wch: 14 },
    { wch: 18 },
    { wch: 18 },
    { wch: 16 },
    { wch: 16 },
  ];

  for (let row = 2; row <= data.length + 1; row++) {
    const cell = `F${row}`;

    if (reservationsSheet[cell]) {
      reservationsSheet[cell].z = '"Q"#,##0.00';
    }
  }

  if (data.length > 0) {
    reservationsSheet["!autofilter"] = {
      ref: `A1:G${data.length + 1}`,
    };
  }

  XLSX.utils.book_append_sheet(
    workbook,
    reservationsSheet,
    "Reservaciones"
  );

  XLSX.writeFile(
    workbook,
    "reporte-amenidades.xlsx"
  );
}