
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, BarChart3, CalendarDays, Clock3, Edit3, Link2, Users, Vote } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type VotacionAPI = {
  id_votacion: number;
  id_asamblea: number | null;
  titulo: string;
  descripcion: string | null;
  estado: string;
  estado_actual: string;
  fecha_inicio: string;
  fecha_cierre: string;
  asamblea_titulo: string | null;
  participantes: number;
  total_propiedades: number;
};
type OpcionAPI = {
  id_opcion: number;
  texto_opcion: string;
  orden: number;
};
type DetalleRespuesta = {
  votacion: VotacionAPI;
  opciones: OpcionAPI[];
};
const etiquetasEstado: Record<string, string> = {
  PROGRAMADA: "Programada",
  ACTIVA: "Activa",
  FINALIZADA: "Finalizada",
  CANCELADA: "Cancelada",
};
function fechaGuatemala(valor: string) {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return { date: "-", time: "-" };
  return {
    date: new Intl.DateTimeFormat("es-GT", {
      timeZone: "America/Guatemala",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(fecha),
    time: new Intl.DateTimeFormat("en-GB", {
      timeZone: "America/Guatemala",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(fecha),
  };
}
export default function VotingDetailPage() {
  const params = useParams();
  const id = String(params.id ?? "");
  const [voting, setVoting] = useState<VotacionAPI | null>(null);
  const [options, setOptions] = useState<OpcionAPI[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    async function cargarVotacion() {
      try {
        setLoading(true);
        setError("");
        const response = await fetch(`${API_URL}/api/votaciones/${encodeURIComponent(id)}`, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        const data: DetalleRespuesta & { error?: string } = await response.json();
        if (!response.ok) throw new Error(data.error || "No se pudo consultar la votación.");
        if (!data.votacion?.id_votacion || !Array.isArray(data.opciones)) {
          throw new Error("El servidor devolvió información de votación inválida.");
        }
        if (controller.signal.aborted) return;
        setVoting(data.votacion);
        setOptions(data.opciones);
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setVoting(null);
          setOptions([]);
          setError(loadError instanceof Error ? loadError.message : "No se pudo cargar la votación.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void cargarVotacion();
    return () => controller.abort();
  }, [id]);
  if (loading) return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">Cargando detalle de votación...</div>
    </main>
  );
  if (!voting) return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-xl font-semibold text-slate-900">Votación no encontrada</h1>
        <p role="alert" className="mt-2 text-sm text-slate-500">{error || "No fue posible consultar esta votación."}</p>
        <Link href="/votaciones?tab=votaciones" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white"><ArrowLeft size={18} /> Volver a votaciones</Link>
      </div>
    </main>
  );
  const estado = etiquetasEstado[voting.estado_actual] || voting.estado_actual;
  const inicio = fechaGuatemala(voting.fecha_inicio);
  const cierre = fechaGuatemala(voting.fecha_cierre);
  const participantes = Number(voting.participantes) || 0;
  const totalPropiedades = Number(voting.total_propiedades) || 0;
  const participation = totalPropiedades > 0 ? Math.round((participantes / totalPropiedades) * 100) : 0;
  const puedeEditar = voting.estado_actual === "PROGRAMADA" && participantes === 0;
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Encabezado */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <Link href="/votaciones?tab=votaciones" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"><ArrowLeft size={18} /></Link>
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold text-slate-900">{voting.titulo}</h1>
                <VotingStatusBadge status={estado} />
              </div>
              <p className="max-w-3xl text-sm leading-6 text-slate-500">{voting.descripcion || "Sin descripción registrada."}</p>
            </div>
          </div>
          <div className="flex gap-3 sm:shrink-0">
            {puedeEditar && (
              <Link href={`/votaciones/votaciones/${voting.id_votacion}/editar`} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"><Edit3 size={17} /> Editar</Link>
            )}
            <Link href={`/votaciones/votaciones/${voting.id_votacion}/resultados`} className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium !text-white transition hover:bg-slate-800"><BarChart3 size={17} /> Ver resultados</Link>
          </div>
        </div>
        {/* Información */}
        <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <InfoCard icon={<CalendarDays size={20} />} label="Fecha de inicio" value={inicio.date} />
          <InfoCard icon={<Clock3 size={20} />} label="Hora de inicio" value={inicio.time} />
          <InfoCard icon={<CalendarDays size={20} />} label="Fecha de cierre" value={cierre.date} />
          <InfoCard icon={<Clock3 size={20} />} label="Hora de cierre" value={cierre.time} />
        </section>
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Columna izquierda */}
          <div className="space-y-6 lg:col-span-2">
            {/* Opciones */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-6">
                <h2 className="font-semibold text-slate-900">Opciones de voto</h2>
                <p className="mt-1 text-sm text-slate-500">Opciones disponibles para esta votación.</p>
              </div>
              <div className="space-y-3">
                {options.length === 0 ? (
                  <p className="text-sm text-slate-500">No hay opciones registradas.</p>
                ) : options.map((option, index) => (
                  <div key={option.id_opcion} className="flex items-center gap-4 rounded-xl border border-slate-200 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-semibold text-slate-600">{index + 1}</div>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500"><Vote size={18} /></div>
                    <p className="font-medium text-slate-800">{option.texto_opcion}</p>
                  </div>
                ))}
              </div>
            </section>
            {/* Participación */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-6">
                <h2 className="font-semibold text-slate-900">Participación</h2>
                <p className="mt-1 text-sm text-slate-500">Resumen de propiedades que han participado en la votación.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <ParticipationCard label="Convocadas" value={totalPropiedades} />
                <ParticipationCard label="Participaron" value={participantes} />
                <ParticipationCard label="Participación" value={`${participation}%`} />
              </div>
              <div className="mt-6">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-slate-500">Progreso de participación</span>
                  <span className="font-medium text-slate-700">{participation}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-slate-900 transition-all" style={{ width: `${Math.max(0, Math.min(100, participation))}%` }} />
                </div>
              </div>
            </section>
          </div>
          {/* Columna derecha */}
          <div className="space-y-6">
            {/* Asamblea */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600"><Link2 size={20} /></div>
              <h2 className="font-semibold text-slate-900">Asamblea asociada</h2>
              {voting.id_asamblea && voting.asamblea_titulo ? (
                <>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{voting.asamblea_titulo}</p>
                  <Link href={`/votaciones/asambleas/${voting.id_asamblea}`} className="mt-4 inline-flex text-sm font-medium text-slate-900 hover:underline">Ver asamblea</Link>
                </>
              ) : (
                <p className="mt-2 text-sm text-slate-500">Esta votación no está asociada a una asamblea.</p>
              )}
            </section>
            {/* Estado */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600"><Users size={20} /></div>
              <h2 className="font-semibold text-slate-900">Estado de la votación</h2>
              <div className="mt-4"><VotingStatusBadge status={estado} /></div>
              <p className="mt-3 text-sm leading-6 text-slate-500">
                {estado === "Activa"
                  ? "La votación se encuentra abierta y puede recibir votos."
                  : estado === "Programada"
                    ? "La votación todavía no ha iniciado."
                    : estado === "Finalizada"
                      ? "La votación ha terminado y ya no puede recibir votos."
                      : "La votación no se encuentra disponible."}
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
function InfoCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">{icon}</div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 font-semibold text-slate-900">{value}</p>
    </div>
  );
}
function ParticipationCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}
function VotingStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Activa: "bg-emerald-50 text-emerald-700",
    Programada: "bg-blue-50 text-blue-700",
    Finalizada: "bg-slate-100 text-slate-600",
    Cancelada: "bg-red-50 text-red-700",
  };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${styles[status] ?? "bg-slate-100 text-slate-600"}`}>{status}</span>;
}
