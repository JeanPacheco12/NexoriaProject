"use client";
import { useEffect, useState } from "react";
import {
  Building2,
  Users,
  Wallet,
  TriangleAlert,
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