"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Car,
  Edit3,
  Home,
  Mail,
  Phone,
  UserRound,
  Users,
} from "lucide-react";

const property = {
  id: 1,
  code: "A-01",
  type: "Casa",
  status: "Ocupada",

  owner: {
    name: "Carlos López",
    phone: "5555-1234",
    email: "carlos@example.com",
  },

  residents: [
    {
      id: 1,
      name: "Carlos López",
      relation: "Propietario",
      phone: "5555-1234",
    },
    {
      id: 2,
      name: "María López",
      relation: "Residente",
      phone: "5555-5678",
    },
    {
      id: 3,
      name: "Andrea López",
      relation: "Residente",
      phone: "5555-9012",
    },
  ],

  vehicles: [
    {
      id: 1,
      brand: "Toyota",
      model: "Corolla",
      plate: "P-123ABC",
      owner: "Carlos López",
    },
    {
      id: 2,
      brand: "Mazda",
      model: "CX-5",
      plate: "P-456XYZ",
      owner: "María López",
    },
  ],
};

export default function PropertyDetailPage() {
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/propiedades"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
            >
              <ArrowLeft size={18} />
            </Link>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold text-slate-900">
                  Propiedad {property.code}
                </h1>

                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                  {property.type}
                </span>

                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                  {property.status}
                </span>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Información general de la propiedad.
              </p>
            </div>
          </div>

          <Link
            href={`/propiedades/${property.id}/editar`}
            className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium !text-white transition hover:bg-slate-800"
          >
            <Edit3 size={17} />
            Editar propiedad
          </Link>
        </div>

        <section className="grid gap-4 md:grid-cols-3">
          <InfoCard
            label="Código"
            value={property.code}
            icon={<Home size={21} />}
          />

          <InfoCard
            label="Tipo"
            value={property.type}
            icon={<Building2 size={21} />}
          />

          <InfoCard
            label="Residentes asociados"
            value={property.residents.length.toString()}
            icon={<Users size={21} />}
          />
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h2 className="font-semibold text-slate-900">
              Propietario
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Persona registrada como propietaria de la unidad.
            </p>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <UserRound size={22} />
            </div>

            <div className="flex-1">
              <p className="font-semibold text-slate-900">
                {property.owner.name}
              </p>

              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                <div className="flex items-center gap-2">
                  <Phone size={15} />
                  {property.owner.phone}
                </div>

                <div className="flex items-center gap-2">
                  <Mail size={15} />
                  {property.owner.email}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="font-semibold text-slate-900">
              Residentes asociados
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Personas registradas dentro de esta propiedad.
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {property.residents.map((resident) => (
              <div
                key={resident.id}
                className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                    <UserRound size={19} />
                  </div>

                  <div>
                    <p className="font-medium text-slate-900">
                      {resident.name}
                    </p>

                    <p className="text-sm text-slate-500">
                      {resident.relation}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Phone size={15} />
                  {resident.phone}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="font-semibold text-slate-900">
              Vehículos asociados
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Vehículos registrados para los residentes de esta propiedad.
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {property.vehicles.map((vehicle) => (
              <div
                key={vehicle.id}
                className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                    <Car size={19} />
                  </div>

                  <div>
                    <p className="font-medium text-slate-900">
                      {vehicle.brand} {vehicle.model}
                    </p>

                    <p className="text-sm text-slate-500">
                      {vehicle.owner}
                    </p>
                  </div>
                </div>

                <span className="w-fit rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700">
                  {vehicle.plate}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

function InfoCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">
            {label}
          </p>

          <p className="mt-1 text-xl font-semibold text-slate-900">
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