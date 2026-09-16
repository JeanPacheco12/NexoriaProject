"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Search,
  UserCheck,
  Users,
} from "lucide-react";

const initialProperties = [
  {
    id: 1,
    property: "Casa A-01",
    resident: "Carlos López",
    present: true,
  },
  {
    id: 2,
    property: "Casa A-02",
    resident: "Ana Martínez",
    present: true,
  },
  {
    id: 3,
    property: "Casa A-03",
    resident: "Luis Herrera",
    present: false,
  },
  {
    id: 4,
    property: "Casa A-04",
    resident: "María González",
    present: false,
  },
  {
    id: 5,
    property: "Casa B-01",
    resident: "José Ramírez",
    present: true,
  },
  {
    id: 6,
    property: "Casa B-02",
    resident: "Sofía Castillo",
    present: false,
  },
  {
    id: 7,
    property: "Casa B-03",
    resident: "Daniel Morales",
    present: false,
  },
  {
    id: 8,
    property: "Casa B-04",
    resident: "Andrea Pérez",
    present: true,
  },
];

export default function AssemblyAttendancePage() {
  const [search, setSearch] = useState("");
  const [properties, setProperties] =
    useState(initialProperties);

  const filteredProperties = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) return properties;

    return properties.filter((item) => {
      return (
        item.property.toLowerCase().includes(value) ||
        item.resident.toLowerCase().includes(value)
      );
    });
  }, [search, properties]);

  const total = properties.length;

  const present = properties.filter(
    (item) => item.present
  ).length;

  const absent = total - present;

  const participation =
    total > 0 ? Math.round((present / total) * 100) : 0;

  function toggleAttendance(id: number) {
    setProperties((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              present: !item.present,
            }
          : item
      )
    );
  }

  function handleSave() {
    const attendance = properties.filter(
      (item) => item.present
    );

    console.log("Asistencia registrada:", attendance);

    alert("Asistencia guardada correctamente");
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Encabezado */}
        <div className="flex items-start gap-4">
          <Link
            href="/votaciones/asambleas/1"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
          >
            <ArrowLeft size={18} />
          </Link>

          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Registrar asistencia
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Asamblea General Ordinaria 2026
            </p>
          </div>
        </div>

        {/* Resumen */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard
            label="Convocadas"
            value={total}
            icon={<Users size={20} />}
          />

          <SummaryCard
            label="Presentes"
            value={present}
            icon={<UserCheck size={20} />}
          />

          <SummaryCard
            label="Ausentes"
            value={absent}
            icon={<Users size={20} />}
          />

          <SummaryCard
            label="Participación"
            value={`${participation}%`}
            icon={<Check size={20} />}
          />
        </section>

        {/* Barra de participación */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-slate-500">
              Propiedades representadas
            </span>

            <span className="font-medium text-slate-700">
              {present} de {total}
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-slate-700 transition-all"
              style={{
                width: `${participation}%`,
              }}
            />
          </div>
        </section>

        {/* Búsqueda */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="relative">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Buscar por propiedad o residente..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
            />
          </div>
        </section>

        {/* Propiedades */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">
              Propiedades convocadas
            </h2>

            <span className="text-sm text-slate-500">
              {filteredProperties.length} resultado
              {filteredProperties.length !== 1
                ? "s"
                : ""}
            </span>
          </div>

          {filteredProperties.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <Search
                size={32}
                className="mx-auto mb-3 text-slate-300"
              />

              <p className="font-medium text-slate-700">
                No encontramos propiedades
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Intenta buscar con otro número de
                propiedad o nombre.
              </p>
            </div>
          ) : (
            filteredProperties.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      item.present
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {item.present ? (
                      <UserCheck size={20} />
                    ) : (
                      <Users size={20} />
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900">
                        {item.property}
                      </h3>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          item.present
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.present
                          ? "Presente"
                          : "Ausente"}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-slate-500">
                      {item.resident}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    toggleAttendance(item.id)
                  }
                  className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                    item.present
                      ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      : "bg-slate-900 text-white hover:bg-slate-800"
                  }`}
                >
                  {item.present
                    ? "Marcar ausente"
                    : "Marcar presente"}
                </button>
              </div>
            ))
          )}
        </section>

        {/* Acciones */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            href="/votaciones/asambleas/1"
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancelar
          </Link>

          <button
            type="button"
            onClick={handleSave}
            className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            <Check size={17} />
            Guardar asistencia
          </button>
        </div>
      </div>
    </main>
  );
}

function SummaryCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
        {icon}
      </div>

      <p className="mt-4 text-sm text-slate-500">
        {label}
      </p>

      <p className="mt-1 text-2xl font-semibold text-slate-900">
        {value}
      </p>
    </div>
  );
}