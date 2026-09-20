"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  UserRound,
  Phone,
  Mail,
  Home,
  BadgeCheck,
} from "lucide-react";

export default function EditResidentPage({ params }: { params: Promise<{ id: string }> }) {
  // Desenvolvemos la promesa de los parámetros (Next.js App Router)
  const resolvedParams = use(params);
  const residenteId = resolvedParams.id;

  // Estado para almacenar los datos del backend
  const [residente, setResidente] = useState<any>(null);
  const [cargando, setCargando] = useState(true);

  // Fetch al cargar la pantalla
  useEffect(() => {
    const cargarResidente = async () => {
      try {
        // Llamamos al nuevo endpoint que creaste en index.js
        const respuesta = await fetch(`http://localhost:4000/api/residentes/${residenteId}`);
        const datos = await respuesta.json();
        setResidente(datos);
      } catch (error) {
        console.error("Error al cargar el residente:", error);
      } finally {
        setCargando(false);
      }
    };

    cargarResidente();
  }, [residenteId]);

  // Pantalla de carga temporal mientras llegan los datos
  if (cargando) {
    return <main className="min-h-screen bg-slate-50 p-8 flex items-center justify-center"><p>Cargando datos del residente...</p></main>;
  }

  // Si el residente no existe o el ID está malo
  if (!residente) {
    return <main className="min-h-screen bg-slate-50 p-8 flex items-center justify-center"><p>Residente no encontrado.</p></main>;
  }

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <Link
            href="/residentes/1"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium !text-slate-500 no-underline transition hover:!text-slate-800"
          >
            <ArrowLeft size={17} />
            Volver al residente
          </Link>

          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Editar residente
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Actualiza la información registrada del residente.
            </p>
          </div>
        </div>

        <form className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <UserRound size={20} />
                </div>

                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Información personal
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Modifica los datos de identificación y contacto.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-6 p-6 md:grid-cols-2">
              <FormField
                label="Nombre completo"
                icon={<UserRound size={18} />}
              >
                <input
                  type="text"
                  defaultValue={`${residente.nombre} ${residente.apellido}`}
                  className="form-input"
                />
              </FormField>

              <FormField label="Teléfono" icon={<Phone size={18} />}>
                <input
                  type="tel"
                  defaultValue={residente.telefono || "Sin registrar"}
                  className="form-input"
                />
              </FormField>

              <FormField label="Correo electrónico" icon={<Mail size={18} />}>
                <input
                  type="email"
                  defaultValue={residente.correo}
                  className="form-input"
                />
              </FormField>

              <FormField
                label="Documento de identificación"
                icon={<BadgeCheck size={18} />}
              >
                <input
                  type="text"
                  defaultValue="1234 56789 0101"
                  className="form-input"
                />
              </FormField>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Home size={20} />
                </div>

                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Información residencial
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Actualiza la relación del residente con su propiedad.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-6 p-6 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Propiedad
                </label>

                <select defaultValue={residente.propiedad || "Sin asignar"} className="form-input">
                  <option>Casa A-12</option>
                  <option>Casa A-15</option>
                  <option>Casa B-08</option>
                  <option>Casa C-04</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Tipo de residente
                </label>

                <select defaultValue={residente.tipo_residente === 'PROPIETARIO' ? 'Propietario' : 'Inquilino'} className="form-input">
                  <option>Propietario</option>
                  <option>Inquilino</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Estado
                </label>

                <select defaultValue={residente.estado} className="form-input">
                  <option>Activo</option>
                  <option>Inactivo</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Fecha de ingreso
                </label>

                <input
                  type="date"
                  defaultValue={residente.fecha_ingreso ? residente.fecha_ingreso.split('T')[0] : ""}
                  className="form-input"
                />
              </div>
            </div>
          </section>

          <div className="flex items-center justify-end gap-3">
            <Link
              href="/residentes/1"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium !text-slate-600 no-underline transition hover:bg-slate-50 hover:!text-slate-800"
            >
              Cancelar
            </Link>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              <Save size={18} />
              Guardar cambios
            </button>
          </div>
        </form>
      </div>

      <style jsx>{`
        .form-input {
          width: 100%;
          border-radius: 0.75rem;
          border: 1px solid rgb(226 232 240);
          background: white;
          padding: 0.625rem 0.875rem;
          font-size: 0.875rem;
          color: rgb(51 65 85);
          outline: none;
          transition: 0.2s;
        }

        .form-input:focus {
          border-color: rgb(59 130 246);
          box-shadow: 0 0 0 3px rgb(219 234 254);
        }
      `}</style>
    </main>
  );
}

function FormField({
  label,
  icon,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>

      <div className="relative">
        <div className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-slate-400">
          {icon}
        </div>

        <div className="[&>input]:!pl-12">
          {children}
        </div>
      </div>
    </div>
  );
}

