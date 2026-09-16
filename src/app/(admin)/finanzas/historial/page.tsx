"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Search,
} from "lucide-react";

const movements = [
  {
    id: 1,
    date: "10/09/2026",
    property: "A-02",
    type: "Cuota",
    concept: "Cuota de mantenimiento - Septiembre",
    amount: 500,
  },
  {
    id: 2,
    date: "10/09/2026",
    property: "B-04",
    type: "Multa",
    concept: "Incumplimiento de reglamento",
    amount: 250,
  },
  {
    id: 3,
    date: "09/09/2026",
    property: "A-01",
    type: "Pago",
    concept: "Pago con tarjeta",
    amount: 500,
  },
  {
    id: 4,
    date: "08/09/2026",
    property: "C-03",
    type: "Cuota",
    concept: "Cuota extraordinaria",
    amount: 300,
  },
  {
    id: 5,
    date: "07/09/2026",
    property: "B-04",
    type: "Cuota",
    concept: "Cuota de mantenimiento - Septiembre",
    amount: 500,
  },
  {
    id: 6,
    date: "05/09/2026",
    property: "A-01",
    type: "Pago",
    concept: "Pago con tarjeta",
    amount: 500,
  },
];

type MovementType = "Todos" | "Cuota" | "Pago" | "Multa";

export default function FinancialHistoryPage() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState<MovementType>("Todos");
  const [property, setProperty] = useState("Todas");

  const properties = [
    "Todas",
    ...Array.from(new Set(movements.map((movement) => movement.property))),
  ];

  const filteredMovements = useMemo(() => {
    const value = search.toLowerCase().trim();

    return movements.filter((movement) => {
      const matchesSearch =
        movement.property.toLowerCase().includes(value) ||
        movement.concept.toLowerCase().includes(value);

      const matchesType =
        type === "Todos" || movement.type === type;

      const matchesProperty =
        property === "Todas" || movement.property === property;

      return matchesSearch && matchesType && matchesProperty;
    });
  }, [search, type, property]);

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* ENCABEZADO */}

        <div>
          <Link
            href="/finanzas"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
          >
            <ArrowLeft size={17} />
            Volver a finanzas
          </Link>

          <div className="mt-4">
            <h1 className="text-2xl font-semibold text-slate-900">
              Historial financiero
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Consulta las cuotas, pagos y multas registradas.
            </p>
          </div>
        </div>

        {/* FILTROS */}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid gap-4 lg:grid-cols-3">

            {/* BUSCADOR */}

            <div className="relative lg:col-span-2">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                placeholder="Buscar por propiedad o concepto..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full rounded-xl border border-slate-200 py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
              />
            </div>

            {/* PROPIEDAD */}

            <select
              value={property}
              onChange={(event) => setProperty(event.target.value)}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-slate-400"
            >
              {properties.map((item) => (
                <option key={item} value={item}>
                  {item === "Todas"
                    ? "Todas las propiedades"
                    : `Propiedad ${item}`}
                </option>
              ))}
            </select>
          </div>

          {/* TIPO */}

          <div className="mt-4 flex flex-wrap gap-2">
            {(
              [
                "Todos",
                "Cuota",
                "Pago",
                "Multa",
              ] as MovementType[]
            ).map((item) => (
              <button
                key={item}
                onClick={() => setType(item)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  type === item
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {item === "Todos" ? "Todos" : `${item}s`}
              </button>
            ))}
          </div>
        </section>

        {/* RESUMEN */}

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <CalendarDays size={17} />
            Historial de movimientos
          </div>

          <span className="text-sm text-slate-500">
            {filteredMovements.length} movimiento
            {filteredMovements.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* TABLA */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {filteredMovements.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <Search
                size={32}
                className="mx-auto mb-3 text-slate-300"
              />

              <p className="font-medium text-slate-700">
                No encontramos movimientos
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Intenta cambiar la búsqueda o los filtros.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr className="text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-3">Fecha</th>
                    <th className="px-5 py-3">Propiedad</th>
                    <th className="px-5 py-3">Tipo</th>
                    <th className="px-5 py-3">Concepto</th>
                    <th className="px-5 py-3 text-right">
                      Monto
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredMovements.map((movement) => (
                    <tr
                      key={movement.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {movement.date}
                      </td>

                      <td className="px-5 py-4">
                        <Link
                          href={`/finanzas/estado-cuenta/${movement.property}`}
                          className="text-sm font-semibold text-slate-800 transition hover:text-slate-500"
                        >
                          {movement.property}
                        </Link>
                      </td>

                      <td className="px-5 py-4">
                        <MovementBadge type={movement.type} />
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {movement.concept}
                      </td>

                      <td
                        className={`px-5 py-4 text-right text-sm font-semibold ${
                          movement.type === "Pago"
                            ? "text-emerald-600"
                            : "text-slate-900"
                        }`}
                      >
                        Q
                        {movement.amount.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        })}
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

function MovementBadge({
  type,
}: {
  type: string;
}) {
  const styles =
    type === "Pago"
      ? "bg-emerald-50 text-emerald-700"
      : type === "Multa"
      ? "bg-red-50 text-red-700"
      : "bg-slate-100 text-slate-700";

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium ${styles}`}
    >
      {type}
    </span>
  );
}