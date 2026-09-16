import {
  ArrowDownRight,
  ArrowUpRight,
  CarFront,
  LogOut,
  QrCode,
  ScanLine,
  ShieldCheck,
  Users,
} from "lucide-react";

import Link from "next/link";

const activity = [
  {
    id: 1,
    name: "Carlos López",
    type: "Residente",
    property: "Casa A-12",
    plate: "P-123ABC",
    time: "07:31",
    movement: "Entrada",
    registeredBy: "Juan Pérez",
  },
  {
    id: 2,
    name: "José Pérez",
    type: "Visitante",
    property: "Casa B-04",
    plate: "P-456XYZ",
    time: "07:28",
    movement: "Entrada",
    registeredBy: "Juan Pérez",
  },
  {
    id: 3,
    name: "Ana Gómez",
    type: "Visitante",
    property: "Casa C-08",
    plate: "Sin vehículo",
    time: "07:22",
    movement: "Salida",
    registeredBy: "Juan Pérez",
  },
  {
    id: 4,
    name: "Luis Herrera",
    type: "Residente",
    property: "Casa D-02",
    plate: "P-987GHT",
    time: "07:10",
    movement: "Salida",
    registeredBy: "María López",
  },
];

export default function AccessPage() {
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Garita
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Control de entradas y salidas del residencial.
          </p>
        </div>

        <section className="grid gap-4 md:grid-cols-3">
          <Link
            href="/accesos/residentes/entrada"
            className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-slate-300 hover:shadow-md"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <CarFront size={22} />
            </div>

            <h2 className="font-semibold text-slate-900">
              Entrada residente
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Buscar por nombre o número de placa.
            </p>
          </Link>

          <Link
            href="/accesos/visitantes/entrada"
            className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-slate-300 hover:shadow-md"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <QrCode size={22} />
            </div>

            <h2 className="font-semibold text-slate-900">
              Escanear QR
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Validar autorización de visitantes.
            </p>
          </Link>

          <Link
            href="/accesos/salida"
            className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-slate-300 hover:shadow-md"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <LogOut size={22} />
            </div>

            <h2 className="font-semibold text-slate-900">
              Registrar salida
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Registrar la salida de residentes o visitantes.
            </p>
          </Link>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Residentes dentro
                </p>

                <p className="mt-1 text-3xl font-semibold text-slate-900">
                  12
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <Users size={22} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Visitantes dentro
                </p>

                <p className="mt-1 text-3xl font-semibold text-slate-900">
                  4
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <ShieldCheck size={22} />
              </div>
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div className="flex items-center gap-2">
              <ScanLine size={18} className="text-slate-500" />

              <div>
                <h2 className="font-semibold text-slate-900">
                  Actividad reciente
                </h2>

                <p className="mt-0.5 text-sm text-slate-500">
                  Últimos movimientos registrados en garita.
                </p>
              </div>
            </div>

            <button className="text-sm font-medium text-slate-600 transition hover:text-slate-900">
              Ver historial
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr className="text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3">Movimiento</th>
                  <th className="px-5 py-3">Persona</th>
                  <th className="px-5 py-3">Vivienda</th>
                  <th className="px-5 py-3">Placa</th>
                  <th className="px-5 py-3">Hora</th>
                  <th className="px-5 py-3">Registrado por</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {activity.map((item) => {
                  const isEntry = item.movement === "Entrada";

                  return (
                    <tr
                      key={item.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div
                            className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                              isEntry
                                ? "bg-emerald-50 text-emerald-600"
                                : "bg-amber-50 text-amber-600"
                            }`}
                          >
                            {isEntry ? (
                              <ArrowDownRight size={17} />
                            ) : (
                              <ArrowUpRight size={17} />
                            )}
                          </div>

                          <span className="text-sm font-medium text-slate-700">
                            {item.movement}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-slate-900">
                          {item.name}
                        </p>

                        <p className="mt-0.5 text-xs text-slate-500">
                          {item.type}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {item.property}
                      </td>

                      <td className="px-5 py-4 text-sm font-medium text-slate-600">
                        {item.plate}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {item.time}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {item.registeredBy}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}