
"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BarChart3, CalendarDays, CheckCircle2, Clock3, MapPin, MoreVertical, Plus, Users, Vote } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type Tab = "asambleas" | "votaciones";
type AsambleaAPI = {
  id_asamblea: number;
  titulo: string;
  tipo: "ORDINARIA" | "EXTRAORDINARIA";
  fecha_asamblea: string;
  ubicacion: string;
  estado: "PROGRAMADA" | "EN_CURSO" | "FINALIZADA" | "CANCELADA";
  tiene_actividad: boolean;
  total_agenda: number;
};
type VotacionAPI = {
  id_votacion: number;
  titulo: string;
  descripcion: string | null;
  fecha_inicio: string;
  fecha_cierre: string;
  estado: string;
  estado_actual: "PROGRAMADA" | "ACTIVA" | "FINALIZADA" | "CANCELADA";
  participantes: number;
  total_propiedades: number;
  id_asamblea: number | null;
  asamblea_titulo: string | null;
};
type Asamblea = {
  id: number;
  title: string;
  date: string;
  time: string;
  location: string;
  type: string;
  status: string;
  hasActivity: boolean;
  fechaISO: string;
};
type Votacion = {
  id: number;
  title: string;
  description: string;
  endDate: string;
  endTime: string;
  participants: number;
  totalProperties: number;
  status: string;
  fechaCierreISO: string;
};
function formatearFecha(valor: string) {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return { fecha: "-", hora: "-" };
  const fechaTexto = new Intl.DateTimeFormat("es-GT", {
    timeZone: "America/Guatemala",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(fecha);
  const horaTexto = new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Guatemala",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(fecha);
  return { fecha: fechaTexto, hora: horaTexto };
}
function convertirAsamblea(item: AsambleaAPI): Asamblea {
  const fecha = formatearFecha(item.fecha_asamblea);
  const estados: Record<string, string> = {
    PROGRAMADA: "Programada",
    EN_CURSO: "En curso",
    FINALIZADA: "Finalizada",
    CANCELADA: "Cancelada",
  };
  return {
    id: Number(item.id_asamblea),
    title: item.titulo,
    date: fecha.fecha,
    time: fecha.hora,
    location: item.ubicacion,
    type: item.tipo === "ORDINARIA" ? "Ordinaria" : "Extraordinaria",
    status: estados[item.estado] || "Programada",
    hasActivity: Boolean(item.tiene_actividad),
    fechaISO: item.fecha_asamblea,
  };
}
function convertirVotacion(item: VotacionAPI): Votacion {
  const cierre = formatearFecha(item.fecha_cierre);
  const estados: Record<string, string> = {
    PROGRAMADA: "Programada",
    ACTIVA: "Activa",
    FINALIZADA: "Finalizada",
    CANCELADA: "Cancelada",
  };
  return {
    id: Number(item.id_votacion),
    title: item.titulo,
    description: item.descripcion || "",
    endDate: cierre.fecha,
    endTime: cierre.hora,
    participants: Number(item.participantes) || 0,
    totalProperties: Number(item.total_propiedades) || 0,
    status: estados[item.estado_actual] || "Programada",
    fechaCierreISO: item.fecha_cierre,
  };
}
export default function VotingAssembliesPage() {
  const [activeTab, setActiveTab] = useState<Tab>("asambleas");
  const [assemblies, setAssemblies] = useState<Asamblea[]>([]);
  const [votings, setVotings] = useState<Votacion[]>([]);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const menuRef = useRef<HTMLDivElement | null>(null);
  const cargarDatos = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError("");
      const [asambleasResponse, votacionesResponse] = await Promise.all([
        fetch(`${API_URL}/api/asambleas`, {
          credentials: "include",
          cache: "no-store",
          signal,
        }),
        fetch(`${API_URL}/api/votaciones`, {
          credentials: "include",
          cache: "no-store",
          signal,
        }),
      ]);
      const [asambleasData, votacionesData] = await Promise.all([
        asambleasResponse.json(),
        votacionesResponse.json(),
      ]);
      if (!asambleasResponse.ok) throw new Error(asambleasData.error || "No se pudieron consultar las asambleas.");
      if (!votacionesResponse.ok) throw new Error(votacionesData.error || "No se pudieron consultar las votaciones.");
      if (!Array.isArray(asambleasData) || !Array.isArray(votacionesData)) {
        throw new Error("El servidor devolvió una respuesta inválida.");
      }
      if (!signal?.aborted) {
        setAssemblies(asambleasData.map(convertirAsamblea));
        setVotings(votacionesData.map(convertirVotacion));
      }
    } catch (err) {
      if (signal?.aborted) return;
      setError(err instanceof Error ? err.message : "No se pudo cargar la información.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    void cargarDatos(controller.signal);
    return () => controller.abort();
  }, [cargarDatos]);
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  function toggleMenu(id: string) {
    if (processing) return;
    setOpenMenu((current) => current === id ? null : id);
  }
  const ahora = Date.now();
  const proximas = assemblies.filter((item) => item.status === "Programada" && new Date(item.fechaISO).getTime() >= ahora).length;
  const activas = votings.filter((item) => item.status === "Activa").length;
  const realizadas = assemblies.filter((item) => item.status === "Finalizada").length;
  const votacionesConParticipacion = votings.filter((item) => item.status !== "Cancelada" && item.totalProperties > 0);
  const participacionPromedio = votacionesConParticipacion.length > 0
    ? Math.round(votacionesConParticipacion.reduce((acumulado, item) => acumulado + (item.participants / item.totalProperties) * 100, 0) / votacionesConParticipacion.length)
    : 0;
  async function ejecutarAccion(url: string, tipo: "asamblea" | "votación") {
    try {
      setProcessing(true);
      setError("");
      setMensaje("");
      const response = await fetch(url, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || `No se pudo procesar la ${tipo}.`);
      setOpenMenu(null);
      setMensaje(data.mensaje || `La ${tipo} fue procesada correctamente.`);
      await cargarDatos();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo completar la operación.");
    } finally {
      setProcessing(false);
    }
  }
  async function handleAssemblyAction(assembly: Asamblea) {
    setOpenMenu(null);
    const pregunta = assembly.hasActivity
      ? `La asamblea "${assembly.title}" tiene votaciones asociadas y no puede eliminarse.\n\n¿Deseas cancelarla? Las votaciones asociadas deben estar cerradas o canceladas.`
      : `¿Deseas eliminar la asamblea "${assembly.title}"?\n\nEsta acción no se puede deshacer.`;
    if (!window.confirm(pregunta)) return;
    await ejecutarAccion(`${API_URL}/api/asambleas/${assembly.id}`, "asamblea");
  }
  async function handleVotingAction(voting: Votacion) {
    setOpenMenu(null);
    const pregunta = voting.participants === 0
      ? `¿Deseas eliminar la votación "${voting.title}"?\n\nSe eliminarán también sus opciones. Esta acción no se puede deshacer.`
      : `La votación "${voting.title}" tiene ${voting.participants} participaciones registradas.\n\n¿Deseas cancelarla conservando los votos?`;
    if (!window.confirm(pregunta)) return;
    await ejecutarAccion(`${API_URL}/api/votaciones/${voting.id}`, "votación");
  }
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Encabezado */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Votaciones y Asambleas</h1>
            <p className="mt-1 text-sm text-slate-500">Gestiona reuniones, consultas y decisiones de la comunidad.</p>
          </div>
          <Link href={activeTab === "asambleas" ? "/votaciones/nueva-asamblea" : "/votaciones/nueva-votacion"} className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium !text-white transition hover:bg-slate-800">
            <Plus size={18} />
            {activeTab === "asambleas" ? "Nueva asamblea" : "Nueva votación"}
          </Link>
        </div>
        {/* Resumen */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard title="Asambleas próximas" value={loading ? "..." : String(proximas)} icon={<CalendarDays size={21} />} />
          <SummaryCard title="Votaciones activas" value={loading ? "..." : String(activas)} icon={<Vote size={21} />} />
          <SummaryCard title="Participación promedio" value={loading ? "..." : `${participacionPromedio}%`} icon={<Users size={21} />} />
          <SummaryCard title="Asambleas realizadas" value={loading ? "..." : String(realizadas)} icon={<CheckCircle2 size={21} />} />
        </section>
        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button type="button" onClick={() => void cargarDatos()} className="ml-3 font-semibold underline">Reintentar</button>
          </div>
        )}
        {mensaje && <p role="status" className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700">{mensaje}</p>}
        {/* Pestañas */}
        <section className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
          <div className="flex gap-2">
            <button type="button" onClick={() => { setActiveTab("asambleas"); setOpenMenu(null); }} className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-medium transition ${activeTab === "asambleas" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"}`}>
              Asambleas
            </button>
            <button type="button" onClick={() => { setActiveTab("votaciones"); setOpenMenu(null); }} className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-medium transition ${activeTab === "votaciones" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"}`}>
              Votaciones
            </button>
          </div>
        </section>
        {/* Contenido */}
        {activeTab === "asambleas" ? (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Asambleas</h2>
              <span className="text-sm text-slate-500">{assemblies.length} registradas</span>
            </div>
            {loading ? (
              <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Cargando asambleas...</p>
            ) : error ? (
              <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">No se pudo cargar el listado.</p>
            ) : assemblies.length === 0 ? (
              <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Todavía no hay asambleas registradas.</p>
            ) : assemblies.map((assembly) => {
              const menuId = `asamblea-${assembly.id}`;
              return (
                <div key={assembly.id} className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600"><CalendarDays size={22} /></div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-slate-900">{assembly.title}</h3>
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">{assembly.type}</span>
                          <StatusBadge status={assembly.status} />
                        </div>
                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                          <div className="flex items-center gap-2"><CalendarDays size={16} className="text-slate-400" /><span>{assembly.date}</span></div>
                          <div className="flex items-center gap-2"><Clock3 size={16} className="text-slate-400" /><span>{assembly.time}</span></div>
                          <div className="flex items-center gap-2"><MapPin size={16} className="text-slate-400" /><span>{assembly.location}</span></div>
                        </div>
                      </div>
                    </div>
                    <div className="relative self-end md:self-auto" ref={openMenu === menuId ? menuRef : undefined}>
                      <button type="button" aria-label={`Acciones de ${assembly.title}`} disabled={processing} onClick={() => toggleMenu(menuId)} className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 disabled:opacity-50">
                        <MoreVertical size={20} />
                      </button>
                      {openMenu === menuId && (
                        <div className="absolute right-0 top-11 z-20 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                          <Link href={`/votaciones/asambleas/${assembly.id}`} onClick={() => setOpenMenu(null)} className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50">Ver detalle</Link>
                          {assembly.status === "Programada" && (
                            <Link href={`/votaciones/asambleas/${assembly.id}/editar`} onClick={() => setOpenMenu(null)} className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50">Editar</Link>
                          )}
                          {!["Finalizada", "Cancelada"].includes(assembly.status) && (
                            <button type="button" disabled={processing} onClick={() => void handleAssemblyAction(assembly)} className="block w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 disabled:opacity-50">
                              {assembly.hasActivity ? "Cancelar asamblea" : "Eliminar asamblea"}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </section>
        ) : (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Votaciones</h2>
              <span className="text-sm text-slate-500">{votings.length} registradas</span>
            </div>
            {loading ? (
              <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Cargando votaciones...</p>
            ) : error ? (
              <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">No se pudo cargar el listado.</p>
            ) : votings.length === 0 ? (
              <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Todavía no hay votaciones registradas.</p>
            ) : votings.map((voting) => {
              const participation = voting.totalProperties > 0 ? Math.round((voting.participants / voting.totalProperties) * 100) : 0;
              const menuId = `votacion-${voting.id}`;
              return (
                <div key={voting.id} className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex flex-1 items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600"><Vote size={22} /></div>
                      <div className="w-full">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-slate-900">{voting.title}</h3>
                          <StatusBadge status={voting.status} />
                        </div>
                        <p className="mt-1 text-sm text-slate-500">{voting.description}</p>
                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                          <div className="flex items-center gap-2"><CalendarDays size={16} className="text-slate-400" /><span>Cierre: {voting.endDate}</span></div>
                          <div className="flex items-center gap-2"><Clock3 size={16} className="text-slate-400" /><span>{voting.endTime}</span></div>
                        </div>
                        <div className="mt-4 max-w-xl">
                          <div className="mb-2 flex items-center justify-between text-sm">
                            <span className="text-slate-500">Participación</span>
                            <span className="font-medium text-slate-700">{voting.participants} de {voting.totalProperties} propiedades · {participation}%</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full rounded-full bg-slate-700" style={{ width: `${Math.max(0, Math.min(100, participation))}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="relative self-end md:self-auto" ref={openMenu === menuId ? menuRef : undefined}>
                      <button type="button" aria-label={`Acciones de ${voting.title}`} disabled={processing} onClick={() => toggleMenu(menuId)} className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 disabled:opacity-50">
                        <MoreVertical size={20} />
                      </button>
                      {openMenu === menuId && (
                        <div className="absolute right-0 top-11 z-20 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                          <Link href={`/votaciones/votaciones/${voting.id}`} onClick={() => setOpenMenu(null)} className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50">Ver detalle</Link>
                          <Link href={`/votaciones/votaciones/${voting.id}/resultados`} onClick={() => setOpenMenu(null)} className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50">Ver resultados</Link>
                          {!["Finalizada", "Cancelada"].includes(voting.status) && voting.participants === 0 && (
                            <Link href={`/votaciones/votaciones/${voting.id}/editar`} onClick={() => setOpenMenu(null)} className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50">Editar</Link>
                          )}
                          {!["Finalizada", "Cancelada"].includes(voting.status) && (
                            <button type="button" disabled={processing} onClick={() => void handleVotingAction(voting)} className="block w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 disabled:opacity-50">
                              {voting.participants === 0 ? "Eliminar votación" : "Cancelar votación"}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}
function SummaryCard({ title, value, icon }: { title: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">{icon}</div>
        <BarChart3 size={18} className="text-slate-300" />
      </div>
      <p className="mt-4 text-sm text-slate-500">{title}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}
function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Programada: "bg-blue-50 text-blue-700",
    Activa: "bg-emerald-50 text-emerald-700",
    Finalizada: "bg-slate-100 text-slate-600",
    Cancelada: "bg-red-50 text-red-700",
    "En curso": "bg-amber-50 text-amber-700",
  };
  return <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${styles[status] ?? "bg-slate-100 text-slate-600"}`}>{status}</span>;
}
