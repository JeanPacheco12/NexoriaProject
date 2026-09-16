import {
  CircleDollarSign,
  CalendarCheck,
  UserRoundCheck,
  TriangleAlert,
} from "lucide-react";

const activities = [
  {
    title: "Pago registrado",
    description: "Casa A-12 pagó Q 650.00",
    time: "Hace 5 min",
    icon: CircleDollarSign,
  },
  {
    title: "Nueva reservación",
    description: "Salón social · Casa B-08",
    time: "Hace 25 min",
    icon: CalendarCheck,
  },
  {
    title: "Visitante registrado",
    description: "Ingreso autorizado por Casa C-04",
    time: "Hace 42 min",
    icon: UserRoundCheck,
  },
  {
    title: "Incidencia reportada",
    description: "Fuga de agua · Área común",
    time: "Hace 1 hora",
    icon: TriangleAlert,
  },
];

export default function RecentActivity() {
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
        {activities.map((activity) => {
          const Icon = activity.icon;

          return (
            <div
              key={`${activity.title}-${activity.description}`}
              className="flex items-center justify-between gap-4 px-6 py-4"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon size={20} />
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {activity.title}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {activity.description}
                  </p>
                </div>
              </div>

              <span className="shrink-0 text-sm text-slate-400">
                {activity.time}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}