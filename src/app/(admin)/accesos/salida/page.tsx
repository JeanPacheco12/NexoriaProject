"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Car,
  LogOut,
  Search,
  UserRound,
  Users,
} from "lucide-react";

const peopleInside = [
  {
    id: 1,
    name: "Carlos López",
    type: "Residente",
    property: "Casa A-12",
    plate: "P-123ABC",
    entryTime: "07:31",
  },
  {
    id: 2,
    name: "José Pérez",
    type: "Visitante",
    property: "Casa B-08",
    plate: "P-456XYZ",
    entryTime: "08:10",
  },
  {
    id: 3,
    name: "Ana Martínez",
    type: "Residente",
    property: "Casa C-04",
    plate: "P-789DEF",
    entryTime: "08:42",
  },
  {
    id: 4,
    name: "Luis Gómez",
    type: "Visitante",
    property: "Casa D-02",
    plate: "Sin vehículo",
    entryTime: "09:15",
  },
];

export default function ExitPage() {
  const [search, setSearch] = useState("");

  const filteredPeople = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) return peopleInside;

    return peopleInside.filter((person) => {
      return (
        person.name.toLowerCase().includes(value) ||
        person.plate.toLowerCase().includes(value) ||
        person.property.toLowerCase().includes(value)
      );
    });
  }, [search]);

  function handleExit(name: string) {
    alert(`Salida registrada para ${name}`);
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex items-center gap-4">
          <Link
            href="/accesos"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
          >
            <ArrowLeft size={18} />
          </Link>

          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Registrar salida
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Selecciona a una persona que actualmente se encuentra dentro.
            </p>
          </div>
        </div>

        <section className="grid gap-4 sm:grid-cols-3">
          <SummaryCard
            label="Personas dentro"
            value={peopleInside.length}
            icon={<Users size={21} />}
          />

          <SummaryCard
            label="Residentes"
            value={
              peopleInside.filter(
                (person) => person.type === "Residente"
              ).length
            }
            icon={<UserRound size={21} />}
          />

          <SummaryCard
            label="Visitantes"
            value={
              peopleInside.filter(
                (person) => person.type === "Visitante"
              ).length
            }
            icon={<LogOut size={21} />}
          />
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="relative">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Buscar por nombre, placa o vivienda..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
            />
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">
              Actualmente dentro
            </h2>

            <span className="text-sm text-slate-500">
              {filteredPeople.length} resultado
              {filteredPeople.length !== 1 ? "s" : ""}
            </span>
          </div>

          {filteredPeople.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <Search
                size={32}
                className="mx-auto mb-3 text-slate-300"
              />

              <p className="font-medium text-slate-700">
                No encontramos coincidencias
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Intenta buscar con otro nombre, placa o vivienda.
              </p>
            </div>
          ) : (
            filteredPeople.map((person) => (
              <div
                key={person.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:flex-row md:items-center md:justify-between"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                    <UserRound size={22} />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900">
                        {person.name}
                      </h3>

                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {person.type}
                      </span>

                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                        Dentro
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-slate-500">
                      {person.property}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <Car
                          size={16}
                          className="text-slate-400"
                        />

                        <span>{person.plate}</span>
                      </div>

                      <span>
                        Entrada:{" "}
                        <strong className="font-medium">
                          {person.entryTime}
                        </strong>
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleExit(person.name)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                  <LogOut size={17} />
                  Registrar salida
                </button>
              </div>
            ))
          )}
        </section>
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
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">
            {label}
          </p>

          <p className="mt-1 text-2xl font-semibold text-slate-900">
            {value}
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          {icon}
        </div>
      </div>
    </div>
  );
}