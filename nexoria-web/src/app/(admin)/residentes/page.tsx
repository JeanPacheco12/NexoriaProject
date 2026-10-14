
"use client";

import {
  Search,
  UserPlus,
  Users,
  Home,
  UserCheck,
  MoreHorizontal,
  Eye,
  Pencil,
  UserX,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

interface ResidenteBD {
  id_usuario: number;
  nombre: string;
  apellido: string;
  telefono: string | null;
  tipo_residente: string;
  total_vehiculos: number;
  estado: string;
  propiedad: string;
}

interface Residente {
  id: number;
  name: string;
  property: string;
  type: string;
  phone: string;
  vehicles: number;
  status: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function ResidentsPage() {
  const [openMenu, setOpenMenu] = useState<number | null>(null);
  const [residentToDeactivate, setResidentToDeactivate] = useState<Residente | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [residentesBD, setResidentesBD] = useState<Residente[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("Todos");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState("");

  // Obtener residentes y propiedades asociadas desde PostgreSQL
  useEffect(() => {
    const controller = new AbortController();

    const cargarResidentes = async () => {
      try {
        setCargando(true);
        setError("");

        const respuesta = await fetch(`${API_URL}/api/residentes`, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal
        });

        if (!respuesta.ok) {
          if (respuesta.status === 401) {
            throw new Error("Tu sesión no está activa. Inicia sesión nuevamente.");
          }
          if (respuesta.status === 403) {
            throw new Error("No tienes permisos para consultar residentes.");
          }
          throw new Error("No se pudieron consultar los residentes.");
        }

        const datos: ResidenteBD[] = await respuesta.json();

        if (!Array.isArray(datos)) {
          throw new Error("El servidor devolvió una respuesta inválida.");
        }

        const datosFormateados: Residente[] = datos.map((res) => ({
          id: res.id_usuario,
          name: `${res.nombre} ${res.apellido}`,
          property: res.propiedad || "Por asignar",
          type: res.tipo_residente === "PROPIETARIO"
            ? "Propietario"
            : res.tipo_residente === "INQUILINO"
              ? "Inquilino"
              : res.tipo_residente || "Sin definir",
          phone: res.telefono || "Sin registrar",
          vehicles: Number(res.total_vehiculos ?? 0),
          status: res.estado === "ACTIVO"
            ? "Activo"
            : res.estado === "INACTIVO"
              ? "Inactivo"
              : "Sin definir",
        }));

        if (!controller.signal.aborted) {
          setResidentesBD(datosFormateados);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Error conectando al backend:", err);
        setError(err instanceof Error ? err.message : "Error de conexión con el servidor.");
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    };

    cargarResidentes();
    return () => controller.abort();
  }, []);

  // Desactivar residente en PostgreSQL
  const desactivarResidente = async () => {
    if (!residentToDeactivate || procesando) return;
    setProcesando(true);
    setError("");

    try {
      const respuesta = await fetch(
        `${API_URL}/api/residentes/${residentToDeactivate.id}/estado`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json"
          },
          credentials: "include",
          body: JSON.stringify({ estado: "INACTIVO" })
        }
      );

      if (!respuesta.ok) {
        const datos = await respuesta.json().catch(() => null);
        throw new Error(datos?.error || "No se pudo desactivar al residente.");
      }

      setResidentesBD((anteriores) =>
        anteriores.map((residente) =>
          residente.id === residentToDeactivate.id
            ? { ...residente, status: "Inactivo" }
            : residente
        )
      );
      setResidentToDeactivate(null);
    } catch (err) {
      console.error("Error al desactivar residente:", err);
      setError(err instanceof Error ? err.message : "Error al actualizar residente.");
      setResidentToDeactivate(null);
    } finally {
      setProcesando(false);
    }
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setOpenMenu(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const totalResidentes = residentesBD.length;
  const totalPropietarios = residentesBD.filter(
    (residente) => residente.type === "Propietario"
  ).length;
  const totalInquilinos = residentesBD.filter(
    (residente) => residente.type === "Inquilino"
  ).length;
  const totalActivos = residentesBD.filter(
    (residente) => residente.status === "Activo"
  ).length;

  const residentesFiltrados = residentesBD.filter((residente) => {
    const texto = busqueda.toLowerCase().trim();
    const coincideBusqueda =
      residente.name.toLowerCase().includes(texto) ||
      residente.property.toLowerCase().includes(texto) ||
      residente.phone.toLowerCase().includes(texto);
    const coincideTipo =
      filtroTipo === "Todos" || residente.type === filtroTipo;
    const coincideEstado =
      filtroEstado === "Todos" || residente.status === filtroEstado;

    return coincideBusqueda && coincideTipo && coincideEstado;
  });

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Residentes
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Administra los residentes registrados en el residencial.
            </p>
          </div>
          <Link
            href="/residentes/nuevo"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium !text-white no-underline transition hover:bg-blue-700 hover:!text-white"
          >
            <UserPlus size={18} />
            Nuevo residente
          </Link>
        </div>

        <section className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Total residentes"
            value={String(totalResidentes)}
            icon={<Users size={20} />}
          />
          <SummaryCard
            title="Propietarios"
            value={String(totalPropietarios)}
            icon={<Home size={20} />}
          />
          <SummaryCard
            title="Inquilinos"
            value={String(totalInquilinos)}
            icon={<UserCheck size={20} />}
          />
          <SummaryCard
            title="Residentes activos"
            value={String(totalActivos)}
            icon={<UserCheck size={20} />}
          />
        </section>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full max-w-md">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Buscar por nombre, propiedad o teléfono..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex gap-3">
              <select
                value={filtroTipo}
                onChange={(e) => setFiltroTipo(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 outline-none"
              >
                <option value="Todos">Todos los tipos</option>
                <option value="Propietario">Propietario</option>
                <option value="Inquilino">Inquilino</option>
              </select>

              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 outline-none"
              >
                <option value="Todos">Todos los estados</option>
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
              </select>
            </div>
          </div>

          <div className="overflow-visible">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr className="text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                  <th className="px-6 py-4">Residente</th>
                  <th className="px-6 py-4">Propiedad</th>
                  <th className="px-6 py-4">Tipo</th>
                  <th className="px-6 py-4">Teléfono</th>
                  <th className="px-6 py-4">Vehículos</th>
                  <th className="px-6 py-4">Estado</th>
                  <th className="px-6 py-4 text-right">Acciones</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {cargando ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-sm text-slate-500">
                      Cargando residentes...
                    </td>
                  </tr>
                ) : residentesFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-sm text-slate-500">
                      {error ? "No se pudieron cargar los residentes." : "No se encontraron residentes."}
                    </td>
                  </tr>
                ) : (
                  residentesFiltrados.map((resident, index) => (
                    <tr
                      key={resident.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 font-medium text-blue-700">
                            {resident.name
                              .split(" ")
                              .filter(Boolean)
                              .map((word) => word[0])
                              .slice(0, 2)
                              .join("")}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-900">
                              {resident.name}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {resident.property}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {resident.type}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {resident.phone}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {resident.vehicles}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            resident.status === "Activo"
                              ? "bg-green-50 text-green-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {resident.status}
                        </span>
                      </td>

                      <td className="relative px-6 py-4 text-right">
                        <div
                          ref={openMenu === resident.id ? menuRef : null}
                          className="relative inline-block"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setOpenMenu(
                                openMenu === resident.id ? null : resident.id
                              )
                            }
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                          >
                            <MoreHorizontal size={18} />
                          </button>

                          {openMenu === resident.id && (
                            <div
                              className={`absolute right-0 z-30 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 text-left shadow-lg ${
                                index >= residentesFiltrados.length - 2
                                  ? "bottom-11"
                                  : "top-11"
                              }`}
                            >
                              <Link
                                href={`/residentes/${resident.id}`}
                                className="flex w-full items-center gap-3 px-4 py-2.5 text-sm !text-slate-600 no-underline transition hover:bg-slate-50 hover:!text-slate-900"
                              >
                                <Eye size={16} />
                                Ver detalle
                              </Link>

                              <Link
                                href={`/residentes/${resident.id}/editar`}
                                className="flex w-full items-center gap-3 px-4 py-2.5 text-sm !text-slate-600 no-underline transition hover:bg-slate-50 hover:!text-slate-900"
                              >
                                <Pencil size={16} />
                                Editar
                              </Link>

                              <div className="my-1 border-t border-slate-100" />

                              {resident.status === "Activo" && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setResidentToDeactivate(resident);
                                    setOpenMenu(null);
                                  }}
                                  className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-red-600 transition hover:bg-red-50"
                                >
                                  <UserX size={16} />
                                  Desactivar
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {residentToDeactivate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <UserX size={22} />
            </div>

            <h2 className="text-lg font-semibold text-slate-900">
              Desactivar residente
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              ¿Estás seguro de que deseas desactivar a{" "}
              <span className="font-medium text-slate-700">
                {residentToDeactivate.name}
              </span>
              ? El residente dejará de aparecer como activo en el sistema.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setResidentToDeactivate(null)}
                disabled={procesando}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={desactivarResidente}
                disabled={procesando}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {procesando ? "Desactivando..." : "Desactivar residente"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function SummaryCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          {icon}
        </div>
      </div>
      <p className="mt-4 text-2xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}
