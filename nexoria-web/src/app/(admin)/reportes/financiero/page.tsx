    "use client";

    import { useEffect, useMemo, useRef, useState } from "react";
    import Link from "next/link";
    import {
    ArrowLeft,
    CalendarDays,
    CircleDollarSign,
    FileDown,
    FileSpreadsheet,
    FileText,
    Search,
    TrendingDown,
    TrendingUp,
    TriangleAlert,
    } from "lucide-react";

    const movements = [
    {
        id: 1,
        property: "A-01",
        resident: "Carlos López",
        concept: "Cuota de mantenimiento",
        amount: 500,
        status: "Pagado",
        date: "2026-09-05",
        type: "Cuota",
    },
    {
        id: 2,
        property: "A-02",
        resident: "Ana Martínez",
        concept: "Cuota de mantenimiento",
        amount: 500,
        status: "Pendiente",
        date: "2026-09-05",
        type: "Cuota",
    },
    {
        id: 3,
        property: "B-04",
        resident: "Luis Herrera",
        concept: "Multa por estacionamiento",
        amount: 250,
        status: "Pendiente",
        date: "2026-09-08",
        type: "Multa",
    },
    {
        id: 4,
        property: "B-05",
        resident: "María García",
        concept: "Cuota de mantenimiento",
        amount: 500,
        status: "Pagado",
        date: "2026-09-10",
        type: "Cuota",
    },
    {
        id: 5,
        property: "C-02",
        resident: "José Ramírez",
        concept: "Cuota extraordinaria",
        amount: 750,
        status: "Pagado",
        date: "2026-09-12",
        type: "Cuota",
    },
    ];

    type Movement = (typeof movements)[number];

    type Summary = {
    totalBilled: number;
    totalPaid: number;
    totalPending: number;
    totalFines: number;
    };

    export default function FinancialReportPage() {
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

    const filteredMovements = useMemo(() => {
        const value = search.toLowerCase().trim();

        return movements.filter((movement) => {
        const matchesSearch =
            !value ||
            movement.property.toLowerCase().includes(value) ||
            movement.resident.toLowerCase().includes(value) ||
            movement.concept.toLowerCase().includes(value);

        const matchesStatus =
            status === "Todos" || movement.status === status;

        return matchesSearch && matchesStatus;
        });
    }, [search, status]);

    const summary = useMemo(
        () => calculateSummary(filteredMovements),
        [filteredMovements]
    );

    async function handleExportPDF() {
        setExportOpen(false);

        try {
        await exportToPDF(filteredMovements, summary, period);
        } catch (error) {
        console.error("Error al exportar PDF:", error);
        }
    }

    async function handleExportExcel() {
        setExportOpen(false);

        try {
        await exportToExcel(filteredMovements, summary, period);
        } catch (error) {
        console.error("Error al exportar Excel:", error);
        }
    }

    return (
        <main className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-7xl space-y-6">
            {/* Encabezado */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <Link
                href="/reportes"
                className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-800"
                >
                <ArrowLeft size={17} />
                Volver a reportes
                </Link>

                <h1 className="text-2xl font-semibold text-slate-900">
                Reporte financiero
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                Consulta cuotas, pagos, multas y saldos pendientes del residencial.
                </p>
            </div>

            {/* Exportar */}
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
                label="Total facturado"
                value={formatCurrency(summary.totalBilled)}
                icon={<CircleDollarSign size={21} />}
            />

            <SummaryCard
                label="Total pagado"
                value={formatCurrency(summary.totalPaid)}
                icon={<TrendingUp size={21} />}
            />

            <SummaryCard
                label="Pendiente"
                value={formatCurrency(summary.totalPending)}
                icon={<TrendingDown size={21} />}
            />

            <SummaryCard
                label="Multas"
                value={formatCurrency(summary.totalFines)}
                icon={<TriangleAlert size={21} />}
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
                    placeholder="Buscar por propiedad, residente o concepto..."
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
                <option>Pagado</option>
                <option>Pendiente</option>
                </select>
            </div>
            </section>

            {/* Detalle */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <h2 className="font-semibold text-slate-900">
                Movimientos financieros
                </h2>

                <span className="text-sm text-slate-500">
                {filteredMovements.length} resultado
                {filteredMovements.length !== 1 ? "s" : ""}
                </span>
            </div>

            {filteredMovements.length === 0 ? (
                <div className="px-6 py-12 text-center">
                <Search size={32} className="mx-auto mb-3 text-slate-300" />

                <p className="font-medium text-slate-700">
                    No encontramos movimientos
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
                        <th className="px-5 py-3">Concepto</th>
                        <th className="px-5 py-3">Fecha</th>
                        <th className="px-5 py-3">Monto</th>
                        <th className="px-5 py-3">Estado</th>
                    </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                    {filteredMovements.map((movement) => (
                        <tr
                        key={movement.id}
                        className="text-sm transition hover:bg-slate-50"
                        >
                        <td className="px-5 py-4 font-medium text-slate-900">
                            {movement.property}
                        </td>

                        <td className="px-5 py-4 text-slate-700">
                            {movement.resident}
                        </td>

                        <td className="px-5 py-4 text-slate-700">
                            {movement.concept}
                        </td>

                        <td className="px-5 py-4 text-slate-500">
                            {formatDate(movement.date)}
                        </td>

                        <td className="px-5 py-4 font-medium text-slate-900">
                            {formatCurrency(movement.amount)}
                        </td>

                        <td className="px-5 py-4">
                            <span
                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                movement.status === "Pagado"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                            >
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

    function calculateSummary(data: Movement[]): Summary {
    return {
        totalBilled: data.reduce(
        (total, movement) => total + movement.amount,
        0
        ),

        totalPaid: data
        .filter((movement) => movement.status === "Pagado")
        .reduce((total, movement) => total + movement.amount, 0),

        totalPending: data
        .filter((movement) => movement.status === "Pendiente")
        .reduce((total, movement) => total + movement.amount, 0),

        totalFines: data
        .filter((movement) => movement.type === "Multa")
        .reduce((total, movement) => total + movement.amount, 0),
    };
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
        return "Personalizado";

        default:
        return "";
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
    data: Movement[],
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
    doc.text("Reporte financiero", 14, 28);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    doc.text(`Período: ${getPeriodLabel(period)}`, 14, 36);
    doc.text(`Generado: ${getGeneratedDate()}`, 14, 42);

    doc.setDrawColor(203, 213, 225);
    doc.line(14, 47, pageWidth - 14, 47);

    // Resumen
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Resumen financiero", 14, 57);

    autoTable(doc, {
        startY: 62,
        head: [
        [
            "Total facturado",
            "Total pagado",
            "Pendiente",
            "Multas",
        ],
        ],
        body: [
        [
            formatCurrency(summary.totalBilled),
            formatCurrency(summary.totalPaid),
            formatCurrency(summary.totalPending),
            formatCurrency(summary.totalFines),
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

    // Movimientos
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(
        "Movimientos financieros",
        14,
        summaryTableEnd + 12
    );

    autoTable(doc, {
        startY: summaryTableEnd + 17,

        head: [
        [
            "Propiedad",
            "Residente",
            "Concepto",
            "Fecha",
            "Monto",
            "Estado",
        ],
        ],

        body: data.map((movement) => [
        movement.property,
        movement.resident,
        movement.concept,
        formatDate(movement.date),
        formatCurrency(movement.amount),
        movement.status,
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
        0: { cellWidth: 27 },
        1: { cellWidth: 47 },
        2: { cellWidth: 72 },
        3: { cellWidth: 35 },
        4: { cellWidth: 35, halign: "right" },
        5: { cellWidth: 30, halign: "center" },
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
            "NEXORIA - Reporte financiero",
            14,
            pageHeight - 7
        );

        doc.text(
            `Página ${doc.getNumberOfPages()}`,
            pageWidth - 14,
            pageHeight - 7,
            { align: "right" }
        );
        },
    });

    doc.save("reporte-financiero.pdf");
    }

    async function exportToExcel(
    data: Movement[],
    summary: Summary,
    period: string
    ) {
    const XLSX = await import("xlsx");

    const workbook = XLSX.utils.book_new();

    // =========================
    // Hoja 1: Resumen
    // =========================
    const summaryData = [
        ["NEXORIA"],
        ["Reporte financiero"],
        [],
        ["Período", getPeriodLabel(period)],
        ["Fecha de generación", getGeneratedDate()],
        [],
        ["Resumen financiero"],
        [],
        ["Concepto", "Monto"],
        ["Total facturado", summary.totalBilled],
        ["Total pagado", summary.totalPaid],
        ["Pendiente", summary.totalPending],
        ["Multas", summary.totalFines],
    ];

    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);

    summarySheet["!cols"] = [
        { wch: 24 },
        { wch: 20 },
    ];

    summarySheet["!merges"] = [
        XLSX.utils.decode_range("A1:B1"),
        XLSX.utils.decode_range("A2:B2"),
        XLSX.utils.decode_range("A7:B7"),
    ];

    // Formato de moneda
    ["B10", "B11", "B12", "B13"].forEach((cell) => {
        if (summarySheet[cell]) {
        summarySheet[cell].z = '"Q"#,##0.00';
        }
    });

    XLSX.utils.book_append_sheet(
        workbook,
        summarySheet,
        "Resumen"
    );

    // =========================
    // Hoja 2: Movimientos
    // =========================
    const movementsData = data.map((movement) => ({
        Propiedad: movement.property,
        Residente: movement.resident,
        Concepto: movement.concept,
        Fecha: formatDate(movement.date),
        Monto: movement.amount,
        Estado: movement.status,
    }));

    const movementsSheet =
        XLSX.utils.json_to_sheet(movementsData);

    movementsSheet["!cols"] = [
        { wch: 14 },
        { wch: 24 },
        { wch: 32 },
        { wch: 18 },
        { wch: 16 },
        { wch: 16 },
    ];

    for (let row = 2; row <= data.length + 1; row++) {
        const cell = `E${row}`;

        if (movementsSheet[cell]) {
        movementsSheet[cell].z = '"Q"#,##0.00';
        }
    }

    // Autofiltro
    if (data.length > 0) {
        movementsSheet["!autofilter"] = {
        ref: `A1:F${data.length + 1}`,
        };
    }

    XLSX.utils.book_append_sheet(
        workbook,
        movementsSheet,
        "Movimientos"
    );

    XLSX.writeFile(
        workbook,
        "reporte-financiero.xlsx"
    );
    }