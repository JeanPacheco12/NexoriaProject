"use client";
import { useEffect, useState } from "react";
import {
  CircleDollarSign,
  CalendarCheck,
  UserRoundCheck,
  TriangleAlert,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
type Activity = {
  tipo: "PAGO" | "RESERVA" | "ACCESO" | "INCIDENCIA";
  id: number;
  titulo: string;
  descripcion: string;
  fecha: string;
};
type ActivityResponse = {
  total: number;
  actividades: Activity[];
};
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
const ACTIVITIES_PER_PAGE = 4;
const activityIcons = {
  PAGO: CircleDollarSign,
  RESERVA: CalendarCheck,
  ACCESO: UserRoundCheck,
  INCIDENCIA: TriangleAlert,
};
function formatActivityTime(fecha: string) {
  const date = new Date(fecha);
  if (Number.isNaN(date.getTime())) return "Sin fecha";
  return new Intl.DateTimeFormat("es-GT", {
    timeZone: "America/Guatemala",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}
export default function RecentActivity() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  useEffect(() => {
    const controller = new AbortController();
    async function cargarActividades() {
      try {
        const response = await fetch(`${API_URL}/api/admin/dashboard/actividad`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("No se pudo consultar la actividad reciente.");
        }
        const data: ActivityResponse = await response.json();
        if (!controller.signal.aborted) {
          setActivities(Array.isArray(data.actividades) ? data.actividades : []);
          setCurrentPage(1);
          setError("");
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "Error al cargar las actividades.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void cargarActividades();
    return () => controller.abort();
  }, []);
  const totalPages = Math.ceil(activities.length / ACTIVITIES_PER_PAGE);
  const startIndex = (currentPage - 1) * ACTIVITIES_PER_PAGE;
  const visibleActivities = activities.slice(startIndex, startIndex + ACTIVITIES_PER_PAGE);
  return (
    <section className="nexoria-card">
      <div className="border-b border-slate-200 px-6 py-5">
        <h2 className="text-lg font-semibold text-slate-900">
          Actividad reciente
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Últimos movimientos registrados en el residencial.
        </p>
      </div>
      <div className="divide-y divide-slate-100">
        {loading ? (
          <div className="px-6 py-8 text-center text-sm text-slate-500">
            Consultando actividad reciente...
          </div>
        ) : error ? (
          <div role="alert" className="px-6 py-8 text-center text-sm text-red-600">
            {error}
          </div>
        ) : activities.length === 0 ? (
          <div className="px-6 py-8 text-center text-sm text-slate-500">
            No hay actividades registradas.
          </div>
        ) : (
          visibleActivities.map((activity) => {
            const Icon = activityIcons[activity.tipo] || UserRoundCheck;
            return (
              <div
                key={`${activity.tipo}-${activity.id}`}
                className="flex items-center justify-between gap-4 px-6 py-4"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon size={20} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900">
                      {activity.titulo}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {activity.descripcion}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-sm text-slate-400">
                  {formatActivityTime(activity.fecha)}
                </span>
              </div>
            );
          })
        )}
      </div>
      {!loading && !error && totalPages > 1 && (
        <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-6 py-4">
          <p className="text-sm text-slate-500">
            Mostrando {startIndex + 1}-{Math.min(startIndex + ACTIVITIES_PER_PAGE, activities.length)} de {activities.length}
          </p>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-500">
              {currentPage} de {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              disabled={currentPage === 1}
              aria-label="Página anterior"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
              disabled={currentPage === totalPages}
              aria-label="Página siguiente"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}