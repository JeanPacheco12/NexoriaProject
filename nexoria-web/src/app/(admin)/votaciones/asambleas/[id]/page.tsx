
"use client";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CalendarDays, CheckCircle2, Clock3, Edit3, MapPin, Play, Plus, Square, UserCheck, Users, Vote } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type AsambleaAPI = {
  id_asamblea: number;
  id_condominio: number;
  titulo: string;
  descripcion: string | null;
  tipo: string;
  fecha_asamblea: string;
  ubicacion: string;
  estado: string;
};
type AgendaAPI = {
  id_agenda: number;
  titulo: string;
  orden: number;
};
type VotacionAPI = {
  id_votacion: number;
  id_asamblea: number | null;
  titulo: string;
  estado: string;
  estado_actual: string;
  participantes: number;
  total_propiedades: number;
};
type DetalleRespuesta = {
  asamblea: AsambleaAPI;
  agenda: AgendaAPI[];
};
type ResumenAsistencia = {
  convocadas: number;
  presentes: number;
  ausentes: number;
  participacion: number;
};
const estadosAsamblea: Record<string, string> = {
  PROGRAMADA: "Programada",
  EN_CURSO: "En curso",
  FINALIZADA: "Finalizada",
  CANCELADA: "Cancelada",
};
const estadosVotacion: Record<string, string> = {
  PROGRAMADA: "Programada",
  ACTIVA: "Activa",
  FINALIZADA: "Finalizada",
  CANCELADA: "Cancelada",
};
function fechaGuatemala(valor: string) {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return { fecha: "-", hora: "-" };
  return {
    fecha: new Intl.DateTimeFormat("es-GT", {
      timeZone: "America/Guatemala",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(fecha),
    hora: new Intl.DateTimeFormat("en-GB", {
      timeZone: "America/Guatemala",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(fecha),
  };
}
function resumenAsistenciaValido(valor: unknown): valor is ResumenAsistencia {
  if (!valor || typeof valor !== "object") return false;
  const datos = valor as Record<string, unknown>;
  return ["convocadas", "presentes", "ausentes", "participacion"].every((campo) => typeof datos[campo] === "number" && Number.isFinite(datos[campo]));
}
export default function AssemblyDetailPage() {
  const params = useParams();
  const id = String(params.id ?? "");
  const [assembly, setAssembly] = useState<AsambleaAPI | null>(null);
  const [agenda, setAgenda] = useState<AgendaAPI[]>([]);
  const [votings, setVotings] = useState<VotacionAPI[]>([]);
  const [resumenAsistencia, setResumenAsistencia] = useState<ResumenAsistencia | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [votingsError, setVotingsError] = useState("");
  const [attendanceError, setAttendanceError] = useState("");
  const cargarDatos = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError("");
    setVotingsError("");
    setAttendanceError("");
    try {
      const response = await fetch(`${API_URL}/api/asambleas/${encodeURIComponent(id)}`, {
        credentials: "include",
        cache: "no-store",
        signal,
      });
      const data: DetalleRespuesta & { error?: string } = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo consultar la asamblea.");
      if (!data.asamblea?.id_asamblea || !Array.isArray(data.agenda)) {
        throw new Error("La información recibida de la asamblea no es válida.");
      }
      if (signal?.aborted) return;
      setAssembly(data.asamblea);
      setAgenda(data.agenda);
      const [votingResult, attendanceResult] = await Promise.allSettled([
        fetch(`${API_URL}/api/votaciones`, {
          credentials: "include",
          cache: "no-store",
          signal,
        }).then(async (r) => {
          const contenido = await r.json();
          if (!r.ok) throw new Error(contenido.error || "No se pudieron consultar las votaciones asociadas.");
          if (!Array.isArray(contenido)) throw new Error("El listado de votaciones no es válido.");
          return contenido as VotacionAPI[];
        }),
        fetch(`${API_URL}/api/asambleas/${encodeURIComponent(id)}/asistencia`, {
          credentials: "include",
          cache: "no-store",
          signal,
        }).then(async (r) => {
          const contenido = await r.json();
          if (!r.ok) throw new Error(contenido.error || "No se pudo consultar la asistencia.");
          if (!resumenAsistenciaValido(contenido.resumen)) throw new Error("El resumen de asistencia no es válido.");
          return contenido.resumen as ResumenAsistencia;
        }),
      ]);
      if (signal?.aborted) return;
      if (votingResult.status === "fulfilled") {
        setVotings(votingResult.value.filter((item) => Number(item.id_asamblea) === Number(data.asamblea.id_asamblea)));
      } else {
        setVotings([]);
        setVotingsError(votingResult.reason instanceof Error ? votingResult.reason.message : "No se pudieron consultar las votaciones.");
      }
      if (attendanceResult.status === "fulfilled") {
        setResumenAsistencia(attendanceResult.value);
      } else {
        setResumenAsistencia(null);
        setAttendanceError(attendanceResult.reason instanceof Error ? attendanceResult.reason.message : "No se pudo consultar la asistencia.");
      }
    } catch (loadError) {
      if (!signal?.aborted) {
        setAssembly(null);
        setAgenda([]);
        setVotings([]);
        setResumenAsistencia(null);
        setError(loadError instanceof Error ? loadError.message : "Error al cargar la asamblea.");
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [id]);
  useEffect(() => {
    const controller = new AbortController();
    void cargarDatos(controller.signal);
    return () => controller.abort();
  }, [cargarDatos]);
  async function cambiarEstado(accion: "iniciar" | "finalizar") {
    if (!assembly || saving) return;
    if (accion === "iniciar" && assembly.estado !== "PROGRAMADA") return;
    if (accion === "finalizar" && assembly.estado !== "EN_CURSO") return;
    const pregunta = accion === "iniciar"
      ? "¿Deseas iniciar esta asamblea? El estado cambiará a En curso."
      : "¿Deseas finalizar esta asamblea? La asistencia quedará cerrada y la asamblea pasará al historial.";
    if (!window.confirm(pregunta)) return;
    try {
      setSaving(true);
      setError("");
      const response = await fetch(`${API_URL}/api/asambleas/${assembly.id_asamblea}/${accion}`, {
        method: "PATCH",
        credentials: "include",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo actualizar el estado.");
      if (!data.asamblea?.id_asamblea) throw new Error("El servidor no confirmó el cambio de estado.");
      setAssembly(data.asamblea);
      await cargarDatos();
    } catch (operationError) {
      setError(operationError instanceof Error ? operationError.message : "No se pudo actualizar la asamblea.");
    } finally {
      setSaving(false);
    }
  }
  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-6xl rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">Cargando detalle de asamblea...</div>
      </main>
    );
  }
  if (!assembly) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-6xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <h1 className="text-xl font-semibold text-slate-900">Asamblea no encontrada</h1>
          <p role="alert" className="mt-2 text-sm text-slate-500">{error || "El registro solicitado no existe."}</p>
          <Link href="/votaciones" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white">
            <ArrowLeft size={18} /> Volver a asambleas
          </Link>
        </div>
      </main>
    );
  }
  const status = estadosAsamblea[assembly.estado] || assembly.estado;
  const fecha = fechaGuatemala(assembly.fecha_asamblea);
  const puedeCrearVotacion = !["FINALIZADA", "CANCELADA"].includes(assembly.estado);
  const convocadas = resumenAsistencia?.convocadas ?? null;
  const representadas = resumenAsistencia?.presentes ?? null;
  const participacion = resumenAsistencia?.participacion ?? null;
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Encabezado */}
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <Link href="/votaciones" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50">
              <ArrowLeft size={18} />
            </Link>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold text-slate-900">{assembly.titulo}</h1>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">{assembly.tipo === "ORDINARIA" ? "Ordinaria" : "Extraordinaria"}</span>
                <AssemblyStatusBadge status={status} />
              </div>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">{assembly.descripcion || "Sin descripción registrada."}</p>
            </div>
          </div>
          {/* Acciones según estado */}
          <div className="flex flex-wrap items-center gap-3">
            {assembly.estado === "PROGRAMADA" && (
              <>
                <Link href={`/votaciones/asambleas/${assembly.id_asamblea}/editar`} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                  <Edit3 size={17} /> Editar asamblea
                </Link>
                <button type="button" onClick={() => void cambiarEstado("iniciar")} disabled={saving} className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50">
                  <Play size={17} /> {saving ? "Iniciando..." : "Iniciar asamblea"}
                </button>
              </>
            )}
            {assembly.estado === "EN_CURSO" && (
              <button type="button" onClick={() => void cambiarEstado("finalizar")} disabled={saving} className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50">
                <Square size={16} /> {saving ? "Finalizando..." : "Finalizar asamblea"}
              </button>
            )}
          </div>
        </div>
        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
            <button type="button" onClick={() => void cargarDatos()} className="ml-3 font-medium underline">Reintentar</button>
          </div>
        )}
        {/* Datos principales */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InfoCard icon={<CalendarDays size={21} />} label="Fecha" value={fecha.fecha} />
          <InfoCard icon={<Clock3 size={21} />} label="Hora" value={fecha.hora} />
          <InfoCard icon={<MapPin size={21} />} label="Lugar" value={assembly.ubicacion} />
        </section>
        {/* Agenda */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h2 className="font-semibold text-slate-900">Agenda</h2>
            <p className="mt-1 text-sm text-slate-500">Temas programados para tratar durante la asamblea.</p>
          </div>
          <div className="space-y-3">
            {agenda.length === 0 ? (
              <p className="text-sm text-slate-500">No hay puntos de agenda registrados.</p>
            ) : agenda.map((item, index) => (
              <div key={item.id_agenda} className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-semibold text-slate-600 shadow-sm">{index + 1}</div>
                <p className="text-sm font-medium text-slate-700">{item.titulo}</p>
              </div>
            ))}
          </div>
        </section>
        {/* Asistencia y quórum */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">Asistencia y quórum</h2>
              <p className="mt-1 text-sm text-slate-500">Control de propiedades representadas durante la asamblea.</p>
            </div>
            <div>
              {assembly.estado === "PROGRAMADA" && (
                <div className="flex items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-400">
                  <UserCheck size={17} /> Asistencia disponible al iniciar
                </div>
              )}
              {assembly.estado === "EN_CURSO" && (
                <Link href={`/votaciones/asambleas/${assembly.id_asamblea}/asistencia`} className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium !text-white transition hover:bg-slate-800">
                  <UserCheck size={17} /> Registrar asistencia
                </Link>
              )}
              {assembly.estado === "FINALIZADA" && (
                <Link href={`/votaciones/asambleas/${assembly.id_asamblea}/asistencia`} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                  <UserCheck size={17} /> Ver asistencia
                </Link>
              )}
            </div>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-slate-500"><Users size={18} /><span className="text-sm">Propiedades convocadas</span></div>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{convocadas ?? "—"}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-slate-500"><UserCheck size={18} /><span className="text-sm">Representadas</span></div>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{representadas ?? "—"}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-slate-500"><CheckCircle2 size={18} /><span className="text-sm">Participación</span></div>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{participacion !== null ? `${participacion}%` : "—"}</p>
            </div>
          </div>
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-slate-500">Propiedades representadas</span>
              <span className="font-medium text-slate-700">
                {representadas !== null && convocadas !== null ? `${representadas} de ${convocadas}` : "Datos no disponibles"}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-slate-700 transition-all" style={{ width: `${Math.max(0, Math.min(100, participacion ?? 0))}%` }} />
            </div>
            {attendanceError && (
              <p role="alert" className="mt-3 text-sm text-red-600">No se pudo cargar el resumen de asistencia: {attendanceError}</p>
            )}
          </div>
        </section>
        {/* Votaciones */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">Votaciones asociadas</h2>
              <p className="mt-1 text-sm text-slate-500">Decisiones sometidas a votación dentro de esta asamblea.</p>
            </div>
            {puedeCrearVotacion && (
              <Link href={`/votaciones/nueva-votacion?asamblea=${assembly.id_asamblea}`} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                <Plus size={17} /> Crear votación
              </Link>
            )}
          </div>
          <div className="mt-6 space-y-3">
            {votingsError ? (
              <p role="alert" className="text-sm text-red-700">{votingsError}</p>
            ) : votings.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 px-6 py-10 text-center">
                <Vote size={30} className="mx-auto mb-3 text-slate-300" />
                <p className="font-medium text-slate-700">No hay votaciones</p>
                <p className="mt-1 text-sm text-slate-500">Esta asamblea todavía no tiene votaciones asociadas.</p>
              </div>
            ) : votings.map((voting) => {
              const participants = Number(voting.participantes) || 0;
              const total = Number(voting.total_propiedades) || 0;
              const participation = total > 0 ? Math.round((participants / total) * 100) : 0;
              return (
                <div key={voting.id_votacion} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600"><Vote size={19} /></div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-slate-900">{voting.titulo}</h3>
                          <VotingStatusBadge status={estadosVotacion[voting.estado_actual] || voting.estado_actual} />
                        </div>
                        <p className="mt-1 text-sm text-slate-500">{participants} de {total} propiedades participaron · {participation}%</p>
                      </div>
                    </div>
                    <Link href={`/votaciones/votaciones/${voting.id_votacion}`} className="text-sm font-medium text-slate-700 hover:text-slate-900">Ver detalle</Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
function InfoCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">{icon}</div>
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-1 font-semibold text-slate-900">{value}</p>
        </div>
      </div>
    </div>
  );
}
function AssemblyStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Programada: "bg-blue-50 text-blue-700",
    "En curso": "bg-emerald-50 text-emerald-700",
    Finalizada: "bg-slate-100 text-slate-600",
    Cancelada: "bg-red-50 text-red-700",
  };
  return <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${styles[status] ?? "bg-slate-100 text-slate-600"}`}>{status}</span>;
}
function VotingStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Activa: "bg-emerald-50 text-emerald-700",
    Finalizada: "bg-slate-100 text-slate-600",
    Programada: "bg-blue-50 text-blue-700",
    Cancelada: "bg-red-50 text-red-700",
  };
  return <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${styles[status] ?? "bg-slate-100 text-slate-600"}`}>{status}</span>;
}
