
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, BarChart3, CheckCircle2, Users, Vote } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type VotingResult = {
  id_votacion: number;
  titulo: string;
  estado_actual: string;
};
type VotingSummary = {
  convocadas: number;
  participantes: number;
  pendientes: number;
  participacion: number;
};
type VotingOption = {
  id_opcion: number;
  texto_opcion: string;
  orden: number;
  votos: number;
  porcentaje: number;
};
type ResultsResponse = {
  votacion: VotingResult;
  resumen: VotingSummary;
  resultados: VotingOption[];
};
const statusLabels: Record<string, string> = {
  ACTIVA: "Activa",
  PROGRAMADA: "Programada",
  FINALIZADA: "Finalizada",
  CANCELADA: "Cancelada",
};
export default function VotingResultsPage() {
  const params = useParams();
  const id = String(params.id ?? "");
  const detailUrl = `/votaciones/votaciones/${encodeURIComponent(id)}`;
  const [voting, setVoting] = useState<VotingResult | null>(null);
  const [summary, setSummary] = useState<VotingSummary | null>(null);
  const [options, setOptions] = useState<VotingOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    async function cargarResultados() {
      try {
        setLoading(true);
        setError("");
        const response = await fetch(`${API_URL}/api/votaciones/${encodeURIComponent(id)}/resultados`, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        const data: ResultsResponse & { error?: string } = await response.json();
        if (!response.ok) throw new Error(data.error || "No se pudieron consultar los resultados.");
        if (!data.votacion?.id_votacion || !data.resumen || !Array.isArray(data.resultados)) {
          throw new Error("El servidor devolvió información de resultados inválida.");
        }
        if (controller.signal.aborted) return;
        setVoting(data.votacion);
        setSummary(data.resumen);
        setOptions(data.resultados);
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setVoting(null);
          setSummary(null);
          setOptions([]);
          setError(loadError instanceof Error ? loadError.message : "No se pudieron cargar los resultados.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void cargarResultados();
    return () => controller.abort();
  }, [id, reloadKey]);
  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-5xl rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          Cargando resultados de votación...
        </div>
      </main>
    );
  }
  if (!voting || !summary) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-5xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <h1 className="text-xl font-semibold text-slate-900">No se pudieron cargar los resultados</h1>
          <p role="alert" className="mt-2 text-sm text-slate-500">{error || "La votación no está disponible."}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href={detailUrl} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700">
              <ArrowLeft size={18} /> Volver al detalle
            </Link>
            <button type="button" onClick={() => setReloadKey((current) => current + 1)} className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white">
              Reintentar
            </button>
          </div>
        </div>
      </main>
    );
  }
  const status = statusLabels[voting.estado_actual] || voting.estado_actual;
  const totalProperties = Number(summary.convocadas) || 0;
  const participants = Number(summary.participantes) || 0;
  const pending = Number(summary.pendientes) || 0;
  const participation = Number(summary.participacion) || 0;
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Encabezado */}
        <div className="flex items-start gap-4">
          <Link href={detailUrl} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold text-slate-900">Resultados de votación</h1>
              <VotingStatusBadge status={status} />
            </div>
            <p className="mt-1 text-sm text-slate-500">{voting.titulo}</p>
          </div>
        </div>
        {/* Resumen */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard icon={<Users size={20} />} label="Convocadas" value={totalProperties} />
          <SummaryCard icon={<CheckCircle2 size={20} />} label="Participaron" value={participants} />
          <SummaryCard icon={<Users size={20} />} label="Pendientes" value={pending} />
          <SummaryCard icon={<BarChart3 size={20} />} label="Participación" value={`${participation}%`} />
        </section>
        {/* Participación */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h2 className="font-semibold text-slate-900">Participación general</h2>
            <p className="mt-1 text-sm text-slate-500">Porcentaje de propiedades que han emitido su voto.</p>
          </div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm text-slate-500">{participants} de {totalProperties} propiedades</span>
            <span className="text-sm font-semibold text-slate-900">{participation}%</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-slate-900 transition-all" style={{ width: `${Math.max(0, Math.min(100, participation))}%` }} />
          </div>
        </section>
        {/* Resultados */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <Vote size={19} />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900">Distribución de votos</h2>
                <p className="mt-1 text-sm text-slate-500">Resultados registrados por cada opción.</p>
              </div>
            </div>
          </div>
          <div className="space-y-5">
            {options.length === 0 ? (
              <p className="text-sm text-slate-500">No hay opciones de votación registradas.</p>
            ) : options.map((option) => {
              const votes = Number(option.votos) || 0;
              const percentage = Number(option.porcentaje) || 0;
              return (
                <div key={option.id_opcion} className="rounded-xl border border-slate-200 p-5">
                  <div className="mb-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-slate-900">{option.texto_opcion}</p>
                      <p className="mt-1 text-sm text-slate-500">{votes} {votes === 1 ? "voto" : "votos"}</p>
                    </div>
                    <span className="text-lg font-semibold text-slate-900">{percentage}%</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-slate-900 transition-all" style={{ width: `${Math.max(0, Math.min(100, percentage))}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          {participants === 0 && options.length > 0 && (
            <p className="mt-5 text-sm text-slate-500">
              Todavía no se han registrado votos. Los resultados se actualizarán cuando la aplicación móvil comience a enviar votos.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
function SummaryCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number | string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">{icon}</div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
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
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${styles[status] ?? "bg-slate-100 text-slate-600"}`}>
      {status}
    </span>
  );
}
