
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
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

interface ResidenteAsociado {
  id: number;
  name: string;
  relation: string;
  phone: string | null;
}

interface VehiculoAsociado {
  id: number;
  brand: string | null;
  model: string | null;
  plate: string;
  owner: string;
}

interface Propiedad {
  id: number;
  code: string;
  type: string;
  status: string;
  torre_bloque: string | null;
  owner: {
    name: string;
    phone: string | null;
    email: string | null;
  } | null;
  residents: ResidenteAsociado[];
  vehicles: VehiculoAsociado[];
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function PropertyDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [property, setProperty] = useState<Propiedad | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();

    const cargarPropiedad = async () => {
      try {
        setCargando(true);
        setError("");
        const respuesta = await fetch(`${API_URL}/api/propiedades/${id}`, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal
        });
        if (!respuesta.ok) {
          if (respuesta.status === 401) {
            throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
          }
          if (respuesta.status === 403) {
            throw new Error("No tienes permisos para consultar esta propiedad.");
          }
          if (respuesta.status === 404) {
            throw new Error("Propiedad no encontrada.");
          }
          throw new Error("No se pudo consultar la propiedad.");
        }
        const datos: Propiedad = await respuesta.json();
        if (!controller.signal.aborted) setProperty(datos);
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Error al cargar propiedad:", err);
        setError(err instanceof Error ? err.message : "Error de conexión con el servidor.");
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    };

    cargarPropiedad();
    return () => controller.abort();
  }, [id]);

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {cargando ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Cargando información de la propiedad...
          </div>
        ) : !property ? (
          <div className="space-y-4">
            <Link href="/propiedades" className="inline-flex items-center gap-2 text-sm text-slate-600">
              <ArrowLeft size={17} />
              Volver a propiedades
            </Link>
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
              {error || "Propiedad no encontrada."}
            </div>
          </div>
        ) : (
          <>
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
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      property.status === "Ocupada"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}>
                      {property.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    Información general de la propiedad.
                    {property.torre_bloque ? ` ${property.torre_bloque}.` : ""}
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
              <InfoCard label="Código" value={property.code} icon={<Home size={21} />} />
              <InfoCard label="Tipo" value={property.type} icon={<Building2 size={21} />} />
              <InfoCard label="Residentes asociados" value={property.residents.length.toString()} icon={<Users size={21} />} />
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5">
                <h2 className="font-semibold text-slate-900">Propietario</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Persona registrada como propietaria de la unidad.
                </p>
              </div>
              {property.owner ? (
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
                        {property.owner.phone || "Sin teléfono"}
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail size={15} />
                        {property.owner.email || "Sin correo"}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  Sin propietario asociado.
                </p>
              )}
            </section>

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="font-semibold text-slate-900">Residentes asociados</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Personas registradas dentro de esta propiedad.
                </p>
              </div>
              <div className="divide-y divide-slate-100">
                {property.residents.length === 0 ? (
                  <p className="px-6 py-5 text-sm text-slate-500">
                    No hay residentes asociados.
                  </p>
                ) : (
                  property.residents.map((resident) => (
                    <div
                      key={resident.id}
                      className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                          <UserRound size={19} />
                        </div>
                        <div>
                          <Link
                            href={`/residentes/${resident.id}`}
                            className="font-medium text-slate-900 hover:text-blue-600"
                          >
                            {resident.name}
                          </Link>
                          <p className="text-sm text-slate-500">
                            {resident.relation}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Phone size={15} />
                        {resident.phone || "Sin teléfono"}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="font-semibold text-slate-900">Vehículos asociados</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Vehículos registrados para los residentes de esta propiedad.
                </p>
              </div>
              <div className="divide-y divide-slate-100">
                {property.vehicles.length === 0 ? (
                  <p className="px-6 py-5 text-sm text-slate-500">
                    No hay vehículos asociados.
                  </p>
                ) : (
                  property.vehicles.map((vehicle) => (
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
                            {[vehicle.brand, vehicle.model].filter(Boolean).join(" ") || "Vehículo"}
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
                  ))
                )}
              </div>
            </section>
          </>
        )}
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
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-1 text-xl font-semibold text-slate-900">{value}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          {icon}
        </div>
      </div>
    </div>
  );
}
