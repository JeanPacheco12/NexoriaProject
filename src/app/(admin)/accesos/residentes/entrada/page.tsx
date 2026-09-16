"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, Car, Search, UserRound } from "lucide-react";
import Link from "next/link";

const residents = [
  {
    id: 1,
    name: "Carlos López",
    property: "Casa A-12",
    plate: "P-123ABC",
    vehicle: "Toyota Corolla",
    status: "Activo",
  },
  {
    id: 2,
    name: "Ana Martínez",
    property: "Casa B-04",
    plate: "P-456XYZ",
    vehicle: "Mazda CX-5",
    status: "Activo",
  },
  {
    id: 3,
    name: "Luis Herrera",
    property: "Casa C-08",
    plate: "P-789DEF",
    vehicle: "Honda Civic",
    status: "Activo",
  },
];

export default function ResidentEntryPage() {
  const [search, setSearch] = useState("");

  const filteredResidents = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) return residents;

    return residents.filter((resident) => {
      return (
        resident.name.toLowerCase().includes(value) ||
        resident.plate.toLowerCase().includes(value)
      );
    });
  }, [search]);

  function handleEntry(name: string) {
    alert(`Entrada registrada para ${name}`);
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
              Entrada de residente
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Busca al residente por nombre o número de placa.
            </p>
          </div>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="relative">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Buscar por nombre o placa..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
            />
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">
              Residentes
            </h2>

            <span className="text-sm text-slate-500">
              {filteredResidents.length} resultado
              {filteredResidents.length !== 1 ? "s" : ""}
            </span>
          </div>

          {filteredResidents.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <Search
                size={32}
                className="mx-auto mb-3 text-slate-300"
              />

              <p className="font-medium text-slate-700">
                No encontramos residentes
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Intenta buscar con otro nombre o número de placa.
              </p>
            </div>
          ) : (
            filteredResidents.map((resident) => (
              <div
                key={resident.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:flex-row md:items-center md:justify-between"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                    <UserRound size={22} />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900">
                        {resident.name}
                      </h3>

                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        Residente
                      </span>

                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                        {resident.status}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-slate-500">
                      {resident.property}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <Car size={16} className="text-slate-400" />
                        <span>{resident.vehicle}</span>
                      </div>

                      <span className="font-medium">
                        {resident.plate}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleEntry(resident.name)}
                  className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                  Registrar entrada
                </button>
              </div>
            ))
          )}
        </section>
      </div>
    </main>
  );
}