
"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Edit3,
  Eye,
  Building2,
  Home,
  MoreVertical,
  Plus,
  Search,
  Users,
} from "lucide-react";

interface Propiedad {
  id: number;
  code: string;
  type: string;
  status: string;
  owner: string | null;
  residents: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Propiedad[]>([]);
  const [search, setSearch] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Obtener propiedades desde el backend
  useEffect(() => {
    const controller = new AbortController();
    const cargarPropiedades = async () => {
      try {
        setCargando(true);
        setError("");
        const respuesta = await fetch(`${API_URL}/api/propiedades`, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal
        });
        if (!respuesta.ok) {
          if (respuesta.status === 401) {
            throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
          }
          if (respuesta.status === 403) {
            throw new Error("No tienes permisos para consultar propiedades.");
          }
          if (respuesta.status === 404) {
            throw new Error("El endpoint de propiedades todavía no está disponible.");
          }
          throw new Error("No se pudieron consultar las propiedades.");
        }
        const datos: Propiedad[] = await respuesta.json();
        if (!Array.isArray(datos)) {
          throw new Error("El servidor devolvió información inválida.");
        }
        if (!controller.signal.aborted) setProperties(datos);
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Error al cargar propiedades:", err);
        setError(err instanceof Error ? err.message : "Error de conexión con el servidor.");
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    };
    cargarPropiedades();
    return () => controller.abort();
  }, []);

  const filteredProperties = useMemo(() => {
    const value = search.toLowerCase().trim();
    if (!value) return properties;
    return properties.filter((property) => {
      return (
        property.code.toLowerCase().includes(value) ||
        property.type.toLowerCase().includes(value) ||
        property.owner?.toLowerCase().includes(value)
      );
    });
  }, [search, properties]);

  const occupied = properties.filter(
    (property) => property.status === "Ocupada"
  ).length;
  const available = properties.filter(
    (property) => property.status === "Disponible"
  ).length;

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Propiedades
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Administra las unidades registradas dentro del residencial.
            </p>
          </div>
          <Link
            href="/propiedades/nueva"
            className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium !text-white transition hover:bg-slate-800"
          >
            <Plus size={18} />
            Nueva propiedad
          </Link>
        </div>

        <section className="grid gap-4 sm:grid-cols-3">
          <SummaryCard
            label="Total propiedades"
            value={properties.length}
            icon={<Building2 size={21} />}
          />
          <SummaryCard
            label="Ocupadas"
            value={occupied}
            icon={<Home size={21} />}
          />
          <SummaryCard
            label="Disponibles"
            value={available}
            icon={<Home size={21} />}
          />
        </section>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="relative">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Buscar por propiedad, tipo o propietario..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
            />
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">
              Unidades registradas
            </h2>
            <span className="text-sm text-slate-500">
              {filteredProperties.length} resultado
              {filteredProperties.length !== 1 ? "s" : ""}
            </span>
          </div>

          {cargando ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">
              Cargando propiedades...
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-dashed border-red-200 bg-white px-6 py-12 text-center">
              <p className="font-medium text-slate-700">
                No se pudieron cargar las propiedades
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Verifica la conexión con el backend.
              </p>
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <Search
                size={32}
                className="mx-auto mb-3 text-slate-300"
              />
              <p className="font-medium text-slate-700">
                No encontramos propiedades
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {search
                  ? "Intenta buscar con otro código, tipo o propietario."
                  : "Todavía no hay propiedades registradas."}
              </p>
            </div>
          ) : (
            filteredProperties.map((property) => (
              <div
                key={property.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 md:flex-row md:items-center md:justify-between"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                    {property.type === "Casa" ? (
                      <Home size={22} />
                    ) : (
                      <Building2 size={22} />
                    )}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold text-slate-900">
                        {property.code}
                      </h3>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {property.type}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          property.status === "Ocupada"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {property.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-500">
                      Propietario
                    </p>
                    <p className="font-medium text-slate-800">
                      {property.owner ?? "Sin propietario asignado"}
                    </p>
                    <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                      <Users size={16} />
                      <span>
                        {property.residents} residente
                        {property.residents !== 1 ? "s" : ""} asociado
                        {property.residents !== 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <PropertyMenu propertyId={property.id} />
                </div>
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

function PropertyMenu({
  propertyId,
}: {
  propertyId: number;
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
      >
        <MoreVertical size={18} />
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-20 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
          <Link
            href={`/propiedades/${propertyId}`}
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 transition hover:bg-slate-50"
          >
            <Eye size={16} />
            Ver detalle
          </Link>
          <Link
            href={`/propiedades/${propertyId}/editar`}
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 transition hover:bg-slate-50"
          >
            <Edit3 size={16} />
            Editar
          </Link>
        </div>
      )}
    </div>
  );
}
