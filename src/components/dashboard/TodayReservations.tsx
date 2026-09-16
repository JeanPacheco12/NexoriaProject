import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";

const reservations = [
  {
    time: "10:00 - 12:00",
    amenity: "Salón social",
    property: "Casa B-08",
    status: "Confirmada",
  },
  {
    time: "15:00 - 17:00",
    amenity: "Cancha deportiva",
    property: "Casa A-15",
    status: "Confirmada",
  },
  {
    time: "18:00 - 21:00",
    amenity: "Área de churrasquera",
    property: "Casa C-04",
    status: "Pendiente",
  },
];

export default function TodayReservations() {
  return (
    <section className="nexoria-card flex h-full flex-col">
      <div className="border-b border-slate-200 px-6 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Reservaciones de hoy
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              3 reservaciones programadas
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <CalendarDays size={20} />
          </div>
        </div>
      </div>

      <div className="flex-1 divide-y divide-slate-100 px-6">
        {reservations.map((reservation) => (
          <div
            key={`${reservation.time}-${reservation.property}`}
            className="flex items-center justify-between gap-4 py-4"
          >
            <div>
              <p className="text-sm font-medium text-slate-900">
                {reservation.amenity}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                {reservation.time} · {reservation.property}
              </p>
            </div>

            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                reservation.status === "Confirmada"
                  ? "bg-green-50 text-green-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {reservation.status}
            </span>
          </div>
        ))}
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