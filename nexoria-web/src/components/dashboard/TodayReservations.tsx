"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
type Reservation = {
  id_reserva: number;
  fecha: string;
  hora_inicio: string;
  hora_fin: string;
  nombre_amenidad: string;
  nombre_residente: string;
  estado_reserva: "CONFIRMADA" | "PENDIENTE" | "RECHAZADA" | "CANCELADA";
};
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
function getTodayDate() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Guatemala",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((item) => item.type === type)?.value || "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}
export default function TodayReservations() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [today] = useState(getTodayDate);
  useEffect(() => {
    const controller = new AbortController();
    async function loadReservations() {
      try {
        const response = await fetch(`${API_URL}/api/reservas`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("No se pudieron consultar las reservaciones.");
        const data: Reservation[] = await response.json();
        if (!controller.signal.aborted) {
          setReservations(Array.isArray(data) ? data : []);
          setError("");
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "Error al cargar reservaciones.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void loadReservations();
    return () => controller.abort();
  }, []);
  const todayReservations = useMemo(() => {
    return reservations
      .filter((reservation) =>
        reservation.fecha === today &&
        ["CONFIRMADA", "PENDIENTE"].includes(reservation.estado_reserva)
      )
      .sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio));
  }, [reservations, today]);
  return (
    <section className="nexoria-card flex h-full flex-col">
      <div className="border-b border-slate-200 px-6 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Reservaciones de hoy
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {loading
                ? "Consultando reservaciones..."
                : `${todayReservations.length} reservación${todayReservations.length !== 1 ? "es" : ""} programada${todayReservations.length !== 1 ? "s" : ""}`}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <CalendarDays size={20} />
          </div>
        </div>
      </div>
      <div className="flex-1 divide-y divide-slate-100 px-6">
        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Cargando reservaciones...
          </p>
        ) : error ? (
          <p role="alert" className="py-8 text-center text-sm text-red-600">
            {error}
          </p>
        ) : todayReservations.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No hay reservaciones confirmadas o pendientes para hoy.
          </p>
        ) : (
          todayReservations.map((reservation) => (
            <div
              key={reservation.id_reserva}
              className="flex items-center justify-between gap-4 py-4"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900">
                  {reservation.nombre_amenidad}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {reservation.hora_inicio} - {reservation.hora_fin} · {reservation.nombre_residente}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                  reservation.estado_reserva === "CONFIRMADA"
                    ? "bg-green-50 text-green-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {reservation.estado_reserva === "CONFIRMADA" ? "Confirmada" : "Pendiente"}
              </span>
            </div>
          ))
        )}
      </div>
      <div className="px-6 pb-6 pt-4">
        <Link
          href="/amenidades"
          className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 transition hover:text-blue-700"
        >
          Ver reservaciones
          <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}