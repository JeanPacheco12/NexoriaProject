
"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Banknote,
  CircleDollarSign,
  Plus,
  ReceiptText,
  Search,
  TrendingUp,
} from "lucide-react";
const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"
).replace(/\/$/, "");
type FinanceSummary = {
  por_cobrar: number;
  recaudado_mes: number;
  propiedades_con_mora: number;
};
type Account = {
  id: number;
  property: string;
  torre_bloque: string | null;
  owner: string;
  status: string;
  balance: number;
  total_cargos: number;
  ultimo_pago: string | null;
};
type Movement = {
  id: number;
  fecha: string | null;
  property: string;
  tipo: string;
  concepto: string;
  amount: number;
  naturaleza: string;
};
type Filter = "Todos" | "Al día" | "Pendiente" | "En mora";
function formatMoney(amount: number) {
  return `Q${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
function formatDate(date: string | null) {
  if (!date) return "Sin fecha";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Sin fecha";
  return parsed.toLocaleDateString("es-GT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "America/Guatemala",
  });
}
function formatMovementType(type: string) {
  switch (type) {
    case "PAGO":
      return "Pago";
    case "MULTA":
      return "Multa";
    case "CUOTA_ORDINARIA":
      return "Cuota";
    case "CUOTA_EXTRAORDINARIA":
      return "Cuota extraordinaria";
    case "RESERVACION":
      return "Reservación";
    default:
      return type || "Otro";
  }
}
export default function FinancePage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("Todos");
  const [summary, setSummary] = useState<FinanceSummary | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [movementsLoading, setMovementsLoading] = useState(true);
  const [summaryError, setSummaryError] = useState("");
  const [accountsError, setAccountsError] = useState("");
  const [movementsError, setMovementsError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    async function cargarResumen() {
      try {
        setSummaryLoading(true);
        setSummaryError("");
        const response = await fetch(`${API_URL}/api/finanzas/resumen`, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("No se pudo consultar el resumen financiero.");
        }
        const data = await response.json();
        const valores = [
          Number(data.por_cobrar),
          Number(data.recaudado_mes),
          Number(data.propiedades_con_mora),
        ];
        if (valores.some((valor) => !Number.isFinite(valor))) {
          throw new Error("Los datos del resumen no son válidos.");
        }
        if (!controller.signal.aborted) {
          setSummary({
            por_cobrar: valores[0],
            recaudado_mes: valores[1],
            propiedades_con_mora: valores[2],
          });
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        setSummary(null);
        setSummaryError(
          error instanceof Error ? error.message : "Error al consultar resumen."
        );
      } finally {
        if (!controller.signal.aborted) setSummaryLoading(false);
      }
    }
    async function cargarEstadosCuenta() {
      try {
        setAccountsLoading(true);
        setAccountsError("");
        const response = await fetch(
          `${API_URL}/api/finanzas/estados-cuenta`,
          {
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }
        );
        if (!response.ok) {
          throw new Error("No se pudieron consultar los estados de cuenta.");
        }
        const data = await response.json();
        if (!Array.isArray(data)) {
          throw new Error("La respuesta de estados de cuenta no es válida.");
        }
        const registros: Account[] = data.map((item) => ({
          id: Number(item.id),
          property: String(item.property ?? ""),
          torre_bloque: item.torre_bloque ?? null,
          owner: String(item.owner ?? "Sin propietario asignado"),
          status: String(item.status ?? "Pendiente"),
          balance: Number(item.balance),
          total_cargos: Number(item.total_cargos),
          ultimo_pago: item.ultimo_pago ?? null,
        }));
        if (
          registros.some(
            (item) =>
              !Number.isSafeInteger(item.id) ||
              item.id <= 0 ||
              !Number.isFinite(item.balance) ||
              !Number.isFinite(item.total_cargos)
          )
        ) {
          throw new Error("Se recibieron estados de cuenta inválidos.");
        }
        if (!controller.signal.aborted) setAccounts(registros);
      } catch (error) {
        if (controller.signal.aborted) return;
        setAccounts([]);
        setAccountsError(
          error instanceof Error
            ? error.message
            : "Error al consultar estados de cuenta."
        );
      } finally {
        if (!controller.signal.aborted) setAccountsLoading(false);
      }
    }
    async function cargarMovimientos() {
      try {
        setMovementsLoading(true);
        setMovementsError("");
        const response = await fetch(
          `${API_URL}/api/finanzas/movimientos?limit=20`,
          {
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }
        );
        if (!response.ok) {
          throw new Error("No se pudieron consultar los movimientos.");
        }
        const data = await response.json();
        if (!Array.isArray(data)) {
          throw new Error("La respuesta de movimientos no es válida.");
        }
        const registros: Movement[] = data.map((item) => ({
          id: Number(item.id),
          fecha: item.fecha ?? null,
          property: String(item.property ?? "Sin propiedad"),
          tipo: String(item.tipo ?? "OTRO"),
          concepto: String(item.concepto ?? ""),
          amount: Number(item.amount),
          naturaleza: String(item.naturaleza ?? "CARGO"),
        }));
        if (
          registros.some(
            (item) =>
              !Number.isSafeInteger(item.id) ||
              !Number.isFinite(item.amount)
          )
        ) {
          throw new Error("Se recibieron movimientos inválidos.");
        }
        if (!controller.signal.aborted) setMovements(registros);
      } catch (error) {
        if (controller.signal.aborted) return;
        setMovements([]);
        setMovementsError(
          error instanceof Error
            ? error.message
            : "Error al consultar movimientos."
        );
      } finally {
        if (!controller.signal.aborted) setMovementsLoading(false);
      }
    }
    cargarResumen();
    cargarEstadosCuenta();
    cargarMovimientos();
    return () => controller.abort();
  }, []);
  const filteredAccounts = useMemo(() => {
    const value = search.toLowerCase().trim();
    return accounts.filter((account) => {
      const matchesSearch =
        account.property.toLowerCase().includes(value) ||
        account.owner.toLowerCase().includes(value) ||
        (account.torre_bloque ?? "").toLowerCase().includes(value);
      const matchesFilter =
        filter === "Todos" || account.status === filter;
      return matchesSearch && matchesFilter;
    });
  }, [accounts, search, filter]);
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
            value={
              summaryLoading
                ? "Cargando..."
                : summary
                ? formatMoney(summary.por_cobrar)
                : "No disponible"
            }
            icon={<CircleDollarSign size={21} />}
          />
          <SummaryCard
            label="Recaudado este mes"
            value={
              summaryLoading
                ? "Cargando..."
                : summary
                ? formatMoney(summary.recaudado_mes)
                : "No disponible"
            }
            icon={<TrendingUp size={21} />}
          />
          <SummaryCard
            label="Propiedades con mora"
            value={
              summaryLoading
                ? "Cargando..."
                : summary
                ? String(summary.propiedades_con_mora)
                : "No disponible"
            }
            icon={<AlertCircle size={21} />}
          />
        </section>
        {summaryError && (
          <div
            role="alert"
            className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
          >
            {summaryError}
          </div>
        )}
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
                type="button"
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
              {accountsLoading
                ? "Cargando..."
                : `${filteredAccounts.length} resultado${filteredAccounts.length !== 1 ? "s" : ""}`}
            </span>
          </div>
          {accountsError && (
            <div
              role="alert"
              className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              {accountsError}
            </div>
          )}
          {accountsLoading ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">
              Cargando estados de cuenta...
            </div>
          ) : accountsError ? null : filteredAccounts.length === 0 ? (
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
                      {account.torre_bloque
                        ? ` (${account.torre_bloque})`
                        : ""}
                    </h3>
                    <StatusBadge status={account.status} />
                  </div>
                  <p className="mt-1 font-medium text-slate-700">
                    {account.owner}
                  </p>
                  <p className="mt-3 text-sm text-slate-500">
                    {account.total_cargos === 0
                      ? "Sin cargos registrados"
                      : account.ultimo_pago
                      ? `Último pago: ${formatDate(account.ultimo_pago)} · ${account.total_cargos} cargo(s) registrados`
                      : `${account.total_cargos} cargo(s) registrados · Sin pagos registrados`}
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
                      {formatMoney(account.balance)}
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
        {/* MOVIMIENTOS RECIENTES */}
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
          {movementsError && (
            <div
              role="alert"
              className="m-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              {movementsError}
            </div>
          )}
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
                {movementsLoading ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-10 text-center text-sm text-slate-500"
                    >
                      Cargando movimientos...
                    </td>
                  </tr>
                ) : movementsError ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-10 text-center text-sm text-slate-500"
                    >
                      No se pudieron cargar los movimientos.
                    </td>
                  </tr>
                ) : movements.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-10 text-center text-sm text-slate-500"
                    >
                      No hay movimientos registrados.
                    </td>
                  </tr>
                ) : (
                  movements.map((movement) => (
                    <tr
                      key={`${movement.naturaleza}-${movement.id}`}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {formatDate(movement.fecha)}
                      </td>
                      <td className="px-5 py-4 text-sm font-medium text-slate-800">
                        {movement.property}
                      </td>
                      <td className="px-5 py-4">
                        <MovementBadge
                          type={formatMovementType(movement.tipo)}
                        />
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {movement.concepto}
                      </td>
                      <td className="px-5 py-4 text-right text-sm font-semibold text-slate-900">
                        {movement.naturaleza === "PAGO" ? "-" : "+"}
                        {formatMoney(movement.amount)}
                      </td>
                    </tr>
                  ))
                )}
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
