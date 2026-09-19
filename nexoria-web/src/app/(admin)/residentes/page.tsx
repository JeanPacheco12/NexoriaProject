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

// Arreglo estático
/*
const residents = [
  {
    id: 1,
    name: "Carlos López",
    property: "Casa A-12",
    type: "Propietario",
    phone: "5555-1234",
    vehicles: 2,
    status: "Activo",
  },
  {
    id: 2,
    name: "Ana Morales",
    property: "Casa B-08",
    type: "Inquilino",
    phone: "5555-5678",
    vehicles: 1,
    status: "Activo",
  },
  {
    id: 3,
    name: "José Ramírez",
    property: "Casa C-04",
    type: "Propietario",
    phone: "5555-9012",
    vehicles: 0,
    status: "Inactivo",
  },
];
*/

export default function ResidentsPage() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [residentToDeactivate, setResidentToDeactivate] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  // 1. NUEVO: Estado para guardar la lista que viene de PostgreSQL
  const [residentesBD, setResidentesBD] = useState<any[]>([]);

  // 2. NUEVO: Fetch al backend cuando la pantalla cargue
  useEffect(() => {
    const cargarResidentes = async () => {
      try {
        const respuesta = await fetch('http://localhost:4000/api/residentes');
        const datos = await respuesta.json();
        
        // Mapeamos los datos de la BD para que encajen con las columnas de Rodrigo
        const datosFormateados = datos.map((res: any) => ({
          id: res.id_usuario,
          name: `${res.nombre} ${res.apellido}`,
          property: "Por asignar", // Pendiente cruzar con tabla de Apartamentos
          type: res.tipo_residente === 'PROPIETARIO' ? 'Propietario' : 'Inquilino',
          phone: res.correo, // Aprovechamos esta columna para mostrar el correo
          vehicles: 0,
          status: "Activo",
        }));

        setResidentesBD(datosFormateados);
      } catch (error) {
        console.error("Error conectando al backend:", error);
      }
    };

    cargarResidentes();
  }, []);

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
            value="128"
            icon={<Users size={20} />}
          />

          <SummaryCard
            title="Propietarios"
            value="82"
            icon={<Home size={20} />}
          />

          <SummaryCard
            title="Inquilinos"
            value="46"
            icon={<UserCheck size={20} />}
          />

          <SummaryCard
            title="Residentes activos"
            value="124"
            icon={<UserCheck size={20} />}
          />
        </section>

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
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex gap-3">
              <select className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 outline-none">
                <option>Todos los tipos</option>
                <option>Propietario</option>
                <option>Inquilino</option>
              </select>

              <select className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 outline-none">
                <option>Todos los estados</option>
                <option>Activo</option>
                <option>Inactivo</option>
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
                {residentesBD.map((resident, index) => (
                  <tr
                    key={resident.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 font-medium text-blue-700">
                          {resident.name
                            .split(" ")
                            .map((word: string) => word[0])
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
                        ref={openMenu === resident.name ? menuRef : null}
                        className="relative inline-block"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setOpenMenu(
                              openMenu === resident.name ? null : resident.name
                            )
                          }
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        >
                          <MoreHorizontal size={18} />
                        </button>

                        {openMenu === resident.name && (
                          <div
                            className={`absolute right-0 z-30 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 text-left shadow-lg ${
                              index >= residentesBD.length - 2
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

                            <button
                              type="button"
                              onClick={() => {
                                setResidentToDeactivate(resident.name);
                                setOpenMenu(null);
                              }}
                              className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-red-600 transition hover:bg-red-50"
                            >
                              <UserX size={16} />
                              Desactivar
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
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
                {residentToDeactivate}
              </span>
              ? El residente dejará de aparecer como activo en el sistema.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setResidentToDeactivate(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={() => setResidentToDeactivate(null)}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700"
              >
                Desactivar residente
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

