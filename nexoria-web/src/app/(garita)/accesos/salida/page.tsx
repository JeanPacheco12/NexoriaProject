"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Car, LogOut, Search, UserRound, Users } from "lucide-react";
type AccesoActivo = {
  id_acceso: number;
  tipo_persona: "RESIDENTE" | "VISITANTE";
  metodo_identificacion: string;
  fecha_entrada: string;
  id_apartamento: number;
  vivienda: string;
  torre_bloque: string | null;
  nombre_persona: string;
  residente_autoriza: string | null;
  registrado_por: string;
};
type RespuestaActivos = {
  total: number;
  residentes: number;
  visitantes: number;
  accesos: AccesoActivo[];
};
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
export default function ExitPage() {
  const [search, setSearch] = useState("");
  const [peopleInside, setPeopleInside] = useState<AccesoActivo[]>([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const mountedRef = useRef(true);
  const registeringRef = useRef(false);
  const cargarAccesos = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await fetch(`${API_URL}/api/accesos/activos`, {
        credentials: "include",
        cache: "no-store",
        signal
      });
      if (!response.ok) {
        throw new Error("No se pudieron consultar las personas dentro del condominio.");
      }
      const data: RespuestaActivos = await response.json();
      if (!mountedRef.current || signal?.aborted) return;
      setPeopleInside(Array.isArray(data.accesos) ? data.accesos : []);
      setError("");
    } catch (err) {
      if (!mountedRef.current || signal?.aborted) return;
      setError(err instanceof Error ? err.message : "Error al consultar los accesos.");
    } finally {
      if (mountedRef.current && !signal?.aborted) setLoading(false);
    }
  }, []);
  useEffect(() => {
    mountedRef.current = true;
    const controller = new AbortController();
    void cargarAccesos(controller.signal);
    const intervalo = window.setInterval(() => {
      if (!registeringRef.current) void cargarAccesos(controller.signal);
    }, 30000);
    return () => {
      mountedRef.current = false;
      controller.abort();
      window.clearInterval(intervalo);
    };
  }, [cargarAccesos]);
  const filteredPeople = useMemo(() => {
    const value = search.toLocaleLowerCase("es-GT").trim();
    if (!value) return peopleInside;
    return peopleInside.filter((person) =>
      person.nombre_persona.toLocaleLowerCase("es-GT").includes(value) ||
      person.vivienda.toLocaleLowerCase("es-GT").includes(value) ||
      (person.torre_bloque || "").toLocaleLowerCase("es-GT").includes(value)
    );
  }, [search, peopleInside]);
  const residentsInside = peopleInside.filter((person) => person.tipo_persona === "RESIDENTE").length;
  const visitorsInside = peopleInside.filter((person) => person.tipo_persona === "VISITANTE").length;
  function formatEntryTime(fecha: string) {
    const date = new Date(fecha);
    if (Number.isNaN(date.getTime())) return "Sin hora";
    return date.toLocaleTimeString("es-GT", {
      timeZone: "America/Guatemala",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
  }
  function formatProperty(person: AccesoActivo) {
    return `${person.vivienda}${person.torre_bloque ? ` (${person.torre_bloque})` : ""}`;
  }
  async function handleExit(person: AccesoActivo) {
    if (registeringRef.current) return;
    registeringRef.current = true;
    setRegistering(person.id_acceso);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`${API_URL}/api/accesos/salida`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_acceso: person.id_acceso })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "No se pudo registrar la salida.");
      }
      if (!mountedRef.current) return;
      setPeopleInside((current) => current.filter((item) => item.id_acceso !== person.id_acceso));
      setMessage(`Salida registrada correctamente para ${person.nombre_persona}.`);
    } catch (err) {
      if (mountedRef.current) {
        setError(err instanceof Error ? err.message : "Error al registrar la salida.");
      }
    } finally {
      registeringRef.current = false;
      if (mountedRef.current) setRegistering(null);
    }
  }
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/accesos" className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Registrar salida</h1>
            <p className="mt-1 text-sm text-slate-500">Selecciona a una persona que actualmente se encuentra dentro.</p>
          </div>
        </div>
        <section className="grid gap-4 sm:grid-cols-3">
          <SummaryCard label="Personas dentro" value={loading ? "..." : peopleInside.length} icon={<Users size={21} />} />
          <SummaryCard label="Residentes" value={loading ? "..." : residentsInside} icon={<UserRound size={21} />} />
          <SummaryCard label="Visitantes" value={loading ? "..." : visitorsInside} icon={<LogOut size={21} />} />
        </section>
        {message && (
          <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-700">{message}</div>
        )}
        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-medium text-red-700">{error}</div>
        )}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="relative">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por nombre o vivienda..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
            />
          </div>
        </section>
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Actualmente dentro</h2>
            <span className="text-sm text-slate-500">{filteredPeople.length} resultado{filteredPeople.length !== 1 ? "s" : ""}</span>
          </div>
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">Consultando personas dentro del condominio...</div>
          ) : filteredPeople.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <Search size={32} className="mx-auto mb-3 text-slate-300" />
              <p className="font-medium text-slate-700">{search.trim() ? "No encontramos coincidencias" : "No hay personas dentro"}</p>
              <p className="mt-1 text-sm text-slate-500">{search.trim() ? "Intenta buscar con otro nombre o vivienda." : "No existen entradas pendientes de registrar salida."}</p>
            </div>
          ) : (
            filteredPeople.map((person) => (
              <div key={person.id_acceso} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:flex-row md:items-center md:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                    <UserRound size={22} />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900">{person.nombre_persona}</h3>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">{person.tipo_persona === "RESIDENTE" ? "Residente" : "Visitante"}</span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">Dentro</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">{formatProperty(person)}</p>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <Car size={16} className="text-slate-400" />
                        <span>Placa sin registrar</span>
                      </div>
                      <span>Entrada: <strong className="font-medium">{formatEntryTime(person.fecha_entrada)}</strong></span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleExit(person)}
                  disabled={registering !== null}
                  className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  <LogOut size={17} />
                  {registering === person.id_acceso ? "Registrando..." : "Registrar salida"}
                </button>
              </div>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
function SummaryCard({ label, value, icon }: { label: string; value: number | string; icon: ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">{icon}</div>
      </div>
    </div>
  );
}