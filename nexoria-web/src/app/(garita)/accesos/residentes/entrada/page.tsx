"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, Car, Search, UserRound } from "lucide-react";
import Link from "next/link";
type Residente = {
  id_residente: number;
  nombre_residente: string;
  id_apartamento: number;
  vivienda: string;
  torre_bloque: string | null;
  tipo_propiedad: string;
  tipo_residente: string;
  tiene_entrada_activa: boolean;
};
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
export default function ResidentEntryPage() {
  const [search, setSearch] = useState("");
  const [residents, setResidents] = useState<Residente[]>([]);
  const [loading, setLoading] = useState(false);
  const [registering, setRegistering] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    const query = search.trim();
    if (!query) {
      setResidents([]);
      setLoading(false);
      setError("");
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_URL}/api/accesos/residentes/buscar?q=${encodeURIComponent(query)}`, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal
        });
        if (!response.ok) {
          throw new Error("No se pudieron consultar los residentes.");
        }
        const data = await response.json();
        if (!controller.signal.aborted) {
          setResidents(Array.isArray(data.residentes) ? data.residentes : []);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        setResidents([]);
        setError(err instanceof Error ? err.message : "Error al buscar residentes.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 350);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [search]);
  async function handleEntry(resident: Residente) {
    if (registering !== null || resident.tiene_entrada_activa) return;
    setRegistering(resident.id_residente);
    setMessage("");
    setError("");
    try {
      const response = await fetch(`${API_URL}/api/accesos/residentes/entrada`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          id_residente: resident.id_residente,
          id_apartamento: resident.id_apartamento
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "No se pudo registrar la entrada.");
      }
      setResidents((current) => current.map((item) =>
        item.id_residente === resident.id_residente
          ? { ...item, tiene_entrada_activa: true }
          : item
      ));
      setMessage(`Entrada registrada correctamente para ${resident.nombre_residente}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al registrar la entrada.");
    } finally {
      setRegistering(null);
    }
  }
  function formatProperty(resident: Residente) {
    const tipo = resident.tipo_propiedad === "CASA" ? "Casa" : "Apartamento";
    return `${tipo} ${resident.vivienda}${resident.torre_bloque ? ` (${resident.torre_bloque})` : ""}`;
  }
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/accesos" className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Entrada de residente</h1>
            <p className="mt-1 text-sm text-slate-500">Busca al residente por nombre o número de vivienda.</p>
          </div>
        </div>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="relative">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por nombre o vivienda..."
              value={search}
              maxLength={100}
              onChange={(e) => {
                setSearch(e.target.value);
                setMessage("");
                setError("");
              }}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
            />
          </div>
        </section>
        {message && (
          <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-700">
            {message}
          </div>
        )}
        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Residentes</h2>
            <span className="text-sm text-slate-500">
              {loading ? "Buscando..." : `${residents.length} resultado${residents.length !== 1 ? "s" : ""}`}
            </span>
          </div>
          {!loading && residents.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <Search size={32} className="mx-auto mb-3 text-slate-300" />
              <p className="font-medium text-slate-700">
                {search.trim() ? "No encontramos residentes" : "Busca un residente"}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {search.trim()
                  ? "Intenta buscar con otro nombre o número de vivienda."
                  : "Ingresa un nombre o número de vivienda para comenzar."}
              </p>
            </div>
          ) : (
            !loading && residents.map((resident) => (
              <div
                key={`${resident.id_residente}-${resident.id_apartamento}`}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:flex-row md:items-center md:justify-between"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                    <UserRound size={22} />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900">{resident.nombre_residente}</h3>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">Residente</span>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${resident.tiene_entrada_activa ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>
                        {resident.tiene_entrada_activa ? "Dentro" : "Sin entrada activa"}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">{formatProperty(resident)}</p>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <Car size={16} className="text-slate-400" />
                        <span>Vehículo no consultado</span>
                      </div>
                      <span className="font-medium">Placa pendiente</span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleEntry(resident)}
                  disabled={resident.tiene_entrada_activa || registering !== null}
                  className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  {registering === resident.id_residente
                    ? "Registrando..."
                    : resident.tiene_entrada_activa
                      ? "Ya se encuentra dentro"
                      : "Registrar entrada"}
                </button>
              </div>
            ))
          )}
          {loading && (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500">
              Consultando residentes...
            </div>
          )}
        </section>
      </div>
    </main>
  );
}