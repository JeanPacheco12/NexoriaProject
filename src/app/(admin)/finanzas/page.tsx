"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Banknote,
  CircleDollarSign,
  CreditCard,
  Plus,
  ReceiptText,
  Search,
  TrendingUp,
} from "lucide-react";

const accounts = [
  {
    id: 1,
    property: "A-01",
    owner: "Carlos López",
    status: "Al día",
    balance: 0,
    description: "Último pago: Q500.00 · 05/09/2026",
  },
  {
    id: 2,
    property: "A-02",
    owner: "Ana Martínez",
    status: "Pendiente",
    balance: 500,
    description: "Cuota septiembre · vence 15/09/2026",
  },
  {
    id: 3,
    property: "B-04",
    owner: "Luis Herrera",
    status: "En mora",
    balance: 1250,
    description: "2 cargos pendientes",
  },
  {
    id: 4,
    property: "B-05",
    owner: "María Gómez",
    status: "Al día",
    balance: 0,
    description: "Último pago: Q500.00 · 02/09/2026",
  },
];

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
];

type Filter = "Todos" | "Al día" | "Pendiente" | "En mora";

export default function FinancePage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("Todos");

  const filteredAccounts = useMemo(() => {
    const value = search.toLowerCase().trim();

    return accounts.filter((account) => {
      const matchesSearch =
        account.property.toLowerCase().includes(value) ||
        account.owner.toLowerCase().includes(value);

      const matchesFilter =
        filter === "Todos" || account.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [search, filter]);

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* ENCABEZADO */}

        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Finanzas
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Control financiero y estados de cuenta del residencial.
          </p>
        </div>

        {/* MÉTRICAS */}

        <section className="grid gap-4 md:grid-cols-3">
          <SummaryCard
            label="Por cobrar"
            value="Q12,450.00"
            icon={<CircleDollarSign size={21} />}
          />

          <SummaryCard
            label="Recaudado este mes"
            value="Q38,750.00"
            icon={<TrendingUp size={21} />}
          />

          <SummaryCard
            label="Propiedades con mora"
            value="8"
            icon={<AlertCircle size={21} />}
          />
        </section>

        {/* ACCIONES */}

        <section className="grid gap-4 md:grid-cols-3">
          <ActionCard
            href="/finanzas/cuotas/nueva"
            icon={<ReceiptText size={21} />}
            title="Generar cuota"
            description="Crear cuotas ordinarias o extraordinarias."
          />

          <ActionCard
            href="/finanzas/multas/nueva"
            icon={<Banknote size={21} />}
            title="Registrar multa"
            description="Agregar una multa al estado de cuenta."
          />
        </section>

        {/* BUSCADOR */}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="relative">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Buscar por propiedad o propietario..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-xl border border-slate-200 py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
            />
          </div>

          {/* FILTROS */}

          <div className="mt-4 flex flex-wrap gap-2">
            {(
              [
                "Todos",
                "Al día",
                "Pendiente",
                "En mora",
              ] as Filter[]
            ).map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  filter === item
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        {/* ESTADOS DE CUENTA */}

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">
                Estados de cuenta
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Situación financiera actual de cada propiedad.
              </p>
            </div>

            <span className="text-sm text-slate-500">
              {filteredAccounts.length} resultado
              {filteredAccounts.length !== 1 ? "s" : ""}
            </span>
          </div>

          {filteredAccounts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <Search
                size={32}
                className="mx-auto mb-3 text-slate-300"
              />

              <p className="font-medium text-slate-700">
                No encontramos estados de cuenta
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Intenta cambiar la búsqueda o los filtros.
              </p>
            </div>
          ) : (
            filteredAccounts.map((account) => (
              <div
                key={account.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 md:flex-row md:items-center md:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-semibold text-slate-900">
                      {account.property}
                    </h3>

                    <StatusBadge status={account.status} />
                  </div>

                  <p className="mt-1 font-medium text-slate-700">
                    {account.owner}
                  </p>

                  <p className="mt-3 text-sm text-slate-500">
                    {account.description}
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="sm:text-right">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Saldo
                    </p>

                    <p
                      className={`mt-1 text-lg font-semibold ${
                        account.balance > 0
                          ? "text-slate-900"
                          : "text-emerald-600"
                      }`}
                    >
                      Q
                      {account.balance.toLocaleString(
                        "en-US",
                        {
                          minimumFractionDigits: 2,
                        }
                      )}
                    </p>
                  </div>

                  <Link
                    href={`/finanzas/estado-cuenta/${account.id}`}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    Ver estado
                  </Link>
                </div>
              </div>
            ))
          )}
        </section>
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="font-semibold text-slate-900">
                Movimientos recientes
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Últimas cuotas, pagos y multas registradas.
              </p>
            </div>

            <Link
              href="/finanzas/historial"
              className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
            >
              Ver historial
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr className="text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3">Fecha</th>
                  <th className="px-5 py-3">Propiedad</th>
                  <th className="px-5 py-3">Tipo</th>
                  <th className="px-5 py-3">Concepto</th>
                  <th className="px-5 py-3 text-right">Monto</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {movements.map((movement) => (
                  <tr
                    key={movement.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4 text-sm text-slate-600">
                      {movement.date}
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-slate-800">
                      {movement.property}
                    </td>

                    <td className="px-5 py-4">
                      <MovementBadge type={movement.type} />
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {movement.concept}
                    </td>

                    <td className="px-5 py-4 text-right text-sm font-semibold text-slate-900">
                      {movement.type === "Pago" ? "-" : "+"}Q
                      {movement.amount.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
          <p className="text-sm text-slate-500">
            {label}
          </p>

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

function ActionCard({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
          {icon}
        </div>

        <Plus
          size={18}
          className="text-slate-400 transition group-hover:text-slate-700"
        />
      </div>

      <h2 className="mt-4 font-semibold text-slate-900">
        {title}
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        {description}
      </p>
    </Link>
  );
}

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const styles =
    status === "Al día"
      ? "bg-emerald-50 text-emerald-700"
      : status === "Pendiente"
      ? "bg-amber-50 text-amber-700"
      : "bg-red-50 text-red-700";

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium ${styles}`}
    >
      {status}
    </span>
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