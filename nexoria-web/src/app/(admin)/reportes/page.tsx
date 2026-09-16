"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CarFront,
  CircleDollarSign,
  FileBarChart,
  Home,
  Wrench,
} from "lucide-react";

const reports = [
  {
    title: "Reporte financiero",
    description:
      "Consulta ingresos, cuotas, pagos, multas y saldos pendientes del residencial.",
    href: "/reportes/financiero",
    icon: CircleDollarSign,
  },
  {
    title: "Accesos",
    description:
      "Consulta entradas y salidas de residentes, visitantes y vehículos.",
    href: "/reportes/accesos",
    icon: CarFront,
  },
  {
    title: "Amenidades",
    description:
      "Analiza las reservaciones y el uso de las áreas comunes del residencial.",
    href: "/reportes/amenidades",
    icon: CalendarDays,
  },
  {
    title: "Incidencias",
    description:
      "Consulta incidencias registradas, su estado y seguimiento.",
    href: "/reportes/incidencias",
    icon: Wrench,
  },
  {
    title: "Residentes y propiedades",
    description:
      "Consulta información general sobre residentes, propiedades y ocupación.",
    href: "/reportes/residentes",
    icon: Home,
  },
];

const periods = [
  { value: "current-month", label: "Este mes" },
  { value: "previous-month", label: "Mes anterior" },
  { value: "current-year", label: "Este año" },
  { value: "custom", label: "Personalizado" },
];

export default function ReportsPage() {
  const [period, setPeriod] = useState("current-month");

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Encabezado */}
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Reportes
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Consulta y analiza la información del residencial por período.
          </p>
        </div>

        {/* Selector de período */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full sm:max-w-xs">
              <label
                htmlFor="period"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Período del reporte
              </label>

              <select
                id="period"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
              >
                {periods.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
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

        {/* Reportes disponibles */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <FileBarChart size={20} className="text-slate-500" />

            <h2 className="font-semibold text-slate-900">
              Reportes disponibles
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {reports.map((report) => {
              const Icon = report.icon;

              return (
                <Link
                  key={report.href}
                  href={report.href}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md"
                >
                  <div className="flex h-full items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                      <Icon size={22} />
                    </div>

                    <div className="flex min-h-28 flex-1 flex-col">
                      <h3 className="font-semibold text-slate-900">
                        {report.title}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-500">
                        {report.description}
                      </p>

                      <div className="mt-auto flex items-center gap-2 pt-4 text-sm font-medium text-slate-700">
                        <span>Ver reporte</span>

                        <ArrowRight
                          size={16}
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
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