
"use client";
import { useEffect, useState } from "react";
import {
  Building2,
  Users,
  Wallet,
  TriangleAlert,
  Sparkles,
  Loader2,
  Lightbulb,
  CheckCircle2,
} from "lucide-react";
import { NexoriaMetricCard } from "@/components/ui";
import RecentActivity from "@/components/dashboard/RecentActivity";
import FinancialStatus from "@/components/dashboard/FinancialStatus";
import TodayReservations from "@/components/dashboard/TodayReservations";
type DashboardSummary = {
  total_propiedades: number;
  propiedades_ocupadas: number;
  total_residentes: number;
  ingresos_mes: number;
  incidencias_abiertas: number;
  incidencias_prioritarias: number;
};
type AnalisisAdministrativo = {
  resumen: string;
  observaciones: string[];
  recomendaciones: string[];
};
type RespuestaResumenIA = {
  mensaje: string;
  indicadores: DashboardSummary;
  analisis: AnalisisAdministrativo;
  aplicado: boolean;
};
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
const formatoNumero = new Intl.NumberFormat("es-GT");
const formatoMoneda = new Intl.NumberFormat("es-GT", {
  style: "currency",
  currency: "GTQ",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
export default function DashboardPage() {
  const [resumen, setResumen] = useState<DashboardSummary | null>(null);
  const [nombreCondominio, setNombreCondominio] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [analisisIA, setAnalisisIA] = useState<AnalisisAdministrativo | null>(null);
  const [generandoIA, setGenerandoIA] = useState(false);
  const [errorIA, setErrorIA] = useState("");
  const [fechaAnalisis, setFechaAnalisis] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    async function cargarDashboard() {
      try {
        const [respuestaResumen, respuestaConfiguracion] = await Promise.all([
          fetch(`${API_URL}/api/admin/dashboard/resumen`, {
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }),
          fetch(`${API_URL}/api/configuracion`, {
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }),
        ]);
        if (!respuestaResumen.ok) {
          throw new Error("No se pudieron consultar los indicadores del dashboard.");
        }
        const datosResumen: DashboardSummary = await respuestaResumen.json();
        if (!controller.signal.aborted) {
          setResumen(datosResumen);
          setError("");
        }
        if (respuestaConfiguracion.ok) {
          const configuracion = await respuestaConfiguracion.json();
          if (!controller.signal.aborted) {
            setNombreCondominio(configuracion.nombre_condominio || "");
          }
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "Error al cargar el dashboard.");
        }
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    }
    void cargarDashboard();
    return () => controller.abort();
  }, []);
  async function generarResumenIA() {
    if (generandoIA) return;
    try {
      setGenerandoIA(true);
      setErrorIA("");
      const response = await fetch(`${API_URL}/api/admin/dashboard/resumen-ia`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      const data: RespuestaResumenIA & { error?: string } = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "No se pudo generar el resumen inteligente.");
      }
      if (!data.analisis ||
          typeof data.analisis.resumen !== "string" ||
          !Array.isArray(data.analisis.observaciones) ||
          !Array.isArray(data.analisis.recomendaciones)) {
        throw new Error("Vertex AI devolvió un resumen inválido.");
      }
      setAnalisisIA(data.analisis);
      setFechaAnalisis(new Date().toLocaleString("es-GT", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "America/Guatemala",
      }));
    } catch (err) {
      setErrorIA(err instanceof Error ? err.message : "Error al generar el resumen.");
    } finally {
      setGenerandoIA(false);
    }
  }
  return (
    <div>
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          Buenos días, Administrador
        </h1>
        <p className="mt-2 text-slate-500">
          Este es el resumen de {nombreCondominio || "tu condominio"} para hoy.
        </p>
      </div>
      {error && (
        <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <NexoriaMetricCard
          title="Propiedades"
          value={cargando ? "..." : formatoNumero.format(resumen?.total_propiedades ?? 0)}
          description={cargando ? "Consultando propiedades..." : `${formatoNumero.format(resumen?.propiedades_ocupadas ?? 0)} propiedades ocupadas`}
          icon={Building2}
        />
        <NexoriaMetricCard
          title="Residentes"
          value={cargando ? "..." : formatoNumero.format(resumen?.total_residentes ?? 0)}
          description="Residentes activos"
          icon={Users}
        />
        <NexoriaMetricCard
          title="Ingresos del mes"
          value={cargando ? "..." : formatoMoneda.format(resumen?.ingresos_mes ?? 0)}
          description="Pagos recibidos durante el mes"
          icon={Wallet}
        />
        <NexoriaMetricCard
          title="Incidencias abiertas"
          value={cargando ? "..." : formatoNumero.format(resumen?.incidencias_abiertas ?? 0)}
          description={cargando ? "Consultando incidencias..." : `${formatoNumero.format(resumen?.incidencias_prioritarias ?? 0)} requieren atención prioritaria`}
          icon={TriangleAlert}
        />
      </div>
      <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles size={19} className="text-blue-600" />
              <h2 className="text-base font-semibold text-slate-900">
                Resumen administrativo inteligente
              </h2>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Analiza los indicadores del condominio y recibe recomendaciones con Vertex AI.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void generarResumenIA()}
            disabled={generandoIA || cargando || !!error}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {generandoIA ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Sparkles size={17} />
            )}
            {generandoIA ? "Generando resumen..." : analisisIA ? "Actualizar análisis" : "Generar resumen con IA"}
          </button>
        </div>
        <div className="px-6 py-5">
          {errorIA && (
            <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {errorIA}
            </div>
          )}
          {!analisisIA ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-center">
              <Sparkles size={28} className="mx-auto text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-700">
                Tu análisis administrativo está listo para generarse
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Presiona el botón para obtener un resumen y recomendaciones basadas en los datos actuales.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Resumen ejecutivo</h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                  {analisisIA.resumen}
                </p>
              </div>
              {analisisIA.observaciones.length > 0 && (
                <div className="border-t border-slate-100 pt-5">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Observaciones principales
                  </h3>
                  <div className="mt-3 space-y-3">
                    {analisisIA.observaciones.map((observacion, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-blue-600" />
                        <p className="text-sm leading-6 text-slate-700">{observacion}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {analisisIA.recomendaciones.length > 0 && (
                <div className="border-t border-slate-100 pt-5">
                  <div className="flex items-center gap-2">
                    <Lightbulb size={18} className="text-amber-600" />
                    <h3 className="text-sm font-semibold text-slate-900">
                      Recomendaciones
                    </h3>
                  </div>
                  <div className="mt-3 space-y-3">
                    {analisisIA.recomendaciones.map((recomendacion, index) => (
                      <div key={index} className="flex items-start gap-3 rounded-xl bg-slate-50 px-4 py-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700">
                          {index + 1}
                        </span>
                        <p className="text-sm leading-6 text-slate-700">{recomendacion}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs text-slate-400">
                  Análisis generado: {fechaAnalisis}. Las recomendaciones son orientativas y no modifican información del condominio.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
      <div className="mt-8">
        <RecentActivity />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <FinancialStatus />
        <TodayReservations />
      </div>
    </div>
  );
}
