import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Car,
  Cat,
  Home,
  Mail,
  Pencil,
  Phone,
  UserRound,
} from "lucide-react";

export default function ResidentDetailPage() {
  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="mx-auto max-w-7xl">
        {/* Volver */}
        <Link
          href="/residentes"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium !text-slate-500 no-underline transition hover:!text-slate-800"
        >
          <ArrowLeft size={17} />
          Volver a residentes
        </Link>

        {/* Encabezado */}
        <div className="mb-8 flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-lg font-semibold text-blue-700">
              CL
            </div>

            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-semibold text-slate-900">
                  Carlos López
                </h1>

                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                  Activo
                </span>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Propietario · Casa A-12
              </p>
            </div>
          </div>

          <button className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
            <Pencil size={17} />
            Editar residente
          </button>
        </div>

        {/* Información principal */}
        <div className="grid gap-6 lg:grid-cols-3">
          <section className="rounded-2xl border border-slate-200 bg-white lg:col-span-2">
            <div className="border-b border-slate-200 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <UserRound size={20} />
                </div>

                <div>
                  <h2 className="font-semibold text-slate-900">
                    Información personal
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Datos registrados del residente.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-6 p-6 md:grid-cols-2">
              <InfoItem
                icon={<UserRound size={18} />}
                label="Nombre completo"
                value="Carlos López"
              />

              <InfoItem
                icon={<Phone size={18} />}
                label="Teléfono"
                value="5555-1234"
              />

              <InfoItem
                icon={<Mail size={18} />}
                label="Correo electrónico"
                value="carlos@email.com"
              />

              <InfoItem
                icon={<BadgeCheck size={18} />}
                label="Documento de identificación"
                value="1234 56789 0101"
              />
            </div>
          </section>

          {/* Propiedad */}
          <section className="rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Home size={20} />
                </div>

                <h2 className="font-semibold text-slate-900">
                  Propiedad
                </h2>
              </div>
            </div>

            <div className="p-6">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Propiedad asociada
              </p>

              <p className="mt-2 text-lg font-semibold text-slate-900">
                Casa A-12
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Propietario
              </p>

              <div className="mt-5 border-t border-slate-100 pt-5">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Fecha de ingreso
                </p>

                <p className="mt-2 text-sm font-medium text-slate-700">
                  15 de enero de 2024
                </p>
              </div>

              <Link
                href="/propiedades"
                className="mt-6 inline-flex text-sm font-medium !text-blue-600 no-underline hover:!text-blue-700"
              >
                Ver propiedad →
              </Link>
            </div>
          </section>
        </div>

        {/* Vehículos y mascotas */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Car size={20} />
                </div>

                <div>
                  <h2 className="font-semibold text-slate-900">
                    Vehículos
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    2 vehículos registrados
                  </p>
                </div>
              </div>

              <button className="text-sm font-medium text-blue-600 hover:text-blue-700">
                + Agregar
              </button>
            </div>

            <div className="divide-y divide-slate-100 px-6">
              <Vehicle
                name="Toyota Corolla"
                details="P-123ABC · Gris"
              />

              <Vehicle
                name="Honda CR-V"
                details="P-456DEF · Negro"
              />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Cat size={20} />
                </div>

                <div>
                  <h2 className="font-semibold text-slate-900">
                    Mascotas
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    1 mascota registrada
                  </p>
                </div>
              </div>

              <button className="text-sm font-medium text-blue-600 hover:text-blue-700">
                + Agregar
              </button>
            </div>

            <div className="px-6">
              <Pet
                name="Max"
                details="Perro · Labrador"
              />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3">
      <div className="mt-0.5 text-slate-400">{icon}</div>

      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          {label}
        </p>

        <p className="mt-1 text-sm font-medium text-slate-800">
          {value}
        </p>
      </div>
    </div>
  );
}

function Vehicle({
  name,
  details,
}: {
  name: string;
  details: string;
}) {
  return (
    <div className="flex items-center gap-3 py-4">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
        <Car size={17} />
      </div>

      <div>
        <p className="text-sm font-medium text-slate-900">{name}</p>
        <p className="mt-1 text-xs text-slate-500">{details}</p>
      </div>
    </div>
  );
}

function Pet({
  name,
  details,
}: {
  name: string;
  details: string;
}) {
  return (
    <div className="flex items-center gap-3 py-4">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
        <Cat size={17} />
      </div>

      <div>
        <p className="text-sm font-medium text-slate-900">{name}</p>
        <p className="mt-1 text-xs text-slate-500">{details}</p>
      </div>
    </div>
  );
}

