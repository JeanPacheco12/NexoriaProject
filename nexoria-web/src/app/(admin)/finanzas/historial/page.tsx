
"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Search } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type Movement = {
  id: number;
  fecha: string | null;
  property: string;
  tipo: string;
  concepto: string;
  amount: number;
  naturaleza: string;
};
type Property = {
  id: number;
  property: string;
  torre_bloque: string | null;
};
type MovementType = "Todos" | "Cuota" | "Pago" | "Multa" | "Reservación";
function formatMoney(value: number) {
  return `Q${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
function formatDate(value: string | null) {
  if (!value) return "Sin fecha";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Sin fecha";
  return date.toLocaleDateString("es-GT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "America/Guatemala",
  });
}
function getMovementType(value: string) {
  switch (value) {
    case "CUOTA_ORDINARIA":
      return "Cuota";
    case "CUOTA_EXTRAORDINARIA":
      return "Cuota extraordinaria";
    case "PAGO":
      return "Pago";
    case "MULTA":
      return "Multa";
    case "RESERVACION":
      return "Reservación";
    default:
      return "Otro";
  }
}
function getMovementCategory(value: string): MovementType | "Otro" {
  if (value === "CUOTA_ORDINARIA" || value === "CUOTA_EXTRAORDINARIA") return "Cuota";
  if (value === "PAGO") return "Pago";
  if (value === "MULTA") return "Multa";
  if (value === "RESERVACION") return "Reservación";
  return "Otro";
}
export default function FinancialHistoryPage() {
  const [movements, setMovements] = useState<Movement[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState<MovementType>("Todos");
  const [property, setProperty] = useState("Todas");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    async function loadHistory() {
      try {
        setLoading(true);
        setError("");
        const [movementsResponse, propertiesResponse] = await Promise.all([
          fetch(`${API_URL}/api/finanzas/movimientos?limit=200`, {
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }),
          fetch(`${API_URL}/api/finanzas/estados-cuenta`, {
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }),
        ]);
        if (!movementsResponse.ok || !propertiesResponse.ok) {
          throw new Error("No se pudo consultar el historial financiero.");
        }
        const movementsData = await movementsResponse.json();
        const propertiesData = await propertiesResponse.json();
        if (!Array.isArray(movementsData) || !Array.isArray(propertiesData)) {
          throw new Error("La información recibida no es válida.");
        }
        const normalizedMovements: Movement[] = movementsData.map((item) => ({
          id: Number(item.id),
          fecha: item.fecha ?? null,
          property: String(item.property ?? "Sin propiedad"),
          tipo: String(item.tipo ?? "OTRO"),
          concepto: String(item.concepto ?? ""),
          amount: Number(item.amount),
          naturaleza: String(item.naturaleza ?? "CARGO"),
        }));
        const normalizedProperties: Property[] = propertiesData.map((item) => ({
          id: Number(item.id),
          property: String(item.property ?? ""),
          torre_bloque: item.torre_bloque ?? null,
        }));
        if (normalizedMovements.some((item) => !Number.isSafeInteger(item.id) || !Number.isFinite(item.amount))) {
          throw new Error("Se recibieron movimientos financieros inválidos.");
        }
        if (!controller.signal.aborted) {
          setMovements(normalizedMovements);
          setProperties(normalizedProperties);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        setMovements([]);
        setProperties([]);
        setError(err instanceof Error ? err.message : "Error al cargar el historial.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadHistory();
    return () => controller.abort();
  }, []);
  const propertyOptions = useMemo(() => {
    return ["Todas", ...Array.from(new Set(movements.map((item) => item.property))).sort()];
  }, [movements]);
  const propertyIds = useMemo(() => {
    const counts = new Map<string, number>();
    const ids = new Map<string, number>();
    properties.forEach((item) => {
      counts.set(item.property, (counts.get(item.property) ?? 0) + 1);
      ids.set(item.property, item.id);
    });
    return new Map(Array.from(ids.entries()).filter(([code]) => counts.get(code) === 1));
  }, [properties]);
  const filteredMovements = useMemo(() => {
    const value = search.toLowerCase().trim();
    return movements.filter((movement) => {
      const matchesSearch =
        movement.property.toLowerCase().includes(value) ||
        movement.concepto.toLowerCase().includes(value);
      const matchesType =
        type === "Todos" || getMovementCategory(movement.tipo) === type;
      const matchesProperty =
        property === "Todas" || movement.property === property;
      return matchesSearch && matchesType && matchesProperty;
    });
  }, [movements, search, type, property]);
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* ENCABEZADO */}
        <div>
          <Link href="/finanzas" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900">
            <ArrowLeft size={17} />
            Volver a finanzas
          </Link>
          <div className="mt-4">
            <h1 className="text-2xl font-semibold text-slate-900">Historial financiero</h1>
            <p className="mt-1 text-sm text-slate-500">Consulta las cuotas, pagos, multas y reservaciones registradas.</p>
          </div>
        </div>
        {/* FILTROS */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="relative lg:col-span-2">
              <Search size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar por propiedad o concepto..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full rounded-xl border border-slate-200 py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
              />
            </div>
            <select
              value={property}
              onChange={(event) => setProperty(event.target.value)}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-slate-400"
            >
              {propertyOptions.map((item) => (
                <option key={item} value={item}>
                  {item === "Todas" ? "Todas las propiedades" : item === "Reservación" ? "Reservaciones" : `Propiedad ${item}`}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {(["Todos", "Cuota", "Pago", "Multa", "Reservación"] as MovementType[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setType(item)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  type === item ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {item === "Todos" ? "Todos" : item === "Cuota" ? "Cuotas" : item === "Pago" ? "Pagos" : item === "Multa" ? "Multas" : "Reservaciones"}
              </button>
            ))}
          </div>
        </section>
        {/* RESUMEN */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <CalendarDays size={17} />
            Historial de movimientos (últimos 200)
          </div>
          <span className="text-sm text-slate-500">
            {loading ? "Cargando..." : `${filteredMovements.length} movimiento${filteredMovements.length !== 1 ? "s" : ""}`}
          </span>
        </div>
        {error && (
          <div role="alert" className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}
        {/* TABLA */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="px-6 py-14 text-center text-sm text-slate-500">Cargando historial financiero...</div>
          ) : error ? (
            <div className="px-6 py-14 text-center text-sm text-slate-500">No se pudo cargar el historial.</div>
          ) : filteredMovements.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <Search size={32} className="mx-auto mb-3 text-slate-300" />
              <p className="font-medium text-slate-700">No encontramos movimientos</p>
              <p className="mt-1 text-sm text-slate-500">Intenta cambiar la búsqueda o los filtros.</p>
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
                    <th className="px-5 py-3 text-right">Monto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMovements.map((movement) => {
                    const propertyId = propertyIds.get(movement.property);
                    return (
                      <tr key={`${movement.naturaleza}-${movement.id}`} className="transition hover:bg-slate-50">
                        <td className="px-5 py-4 text-sm text-slate-600">{formatDate(movement.fecha)}</td>
                        <td className="px-5 py-4">
                          {propertyId !== undefined ? (
                            <Link href={`/finanzas/estado-cuenta/${propertyId}`} className="text-sm font-semibold text-slate-800 transition hover:text-slate-500">
                              {movement.property}
                            </Link>
                          ) : (
                            <span className="text-sm font-medium text-slate-700">{movement.property}</span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <MovementBadge type={getMovementType(movement.tipo)} />
                        </td>
                        <td className="px-5 py-4 text-sm text-slate-600">{movement.concepto}</td>
                        <td className={`px-5 py-4 text-right text-sm font-semibold ${movement.naturaleza === "PAGO" ? "text-emerald-600" : "text-slate-900"}`}>
                          {movement.naturaleza === "PAGO" ? "-" : "+"}{formatMoney(movement.amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
function MovementBadge({ type }: { type: string }) {
  const styles = type === "Pago" ? "bg-emerald-50 text-emerald-700" : type === "Multa" ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-700";
  return <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${styles}`}>{type}</span>;
}
