"use client";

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

export default function NewResidentPage() {
  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <Link
            href="/residentes"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-800"
          >
            <ArrowLeft size={17} />
            Volver a residentes
          </Link>

          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Nuevo residente
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Registra la información principal del residente.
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
                    Datos básicos de identificación y contacto.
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
                  placeholder="Ej. Carlos López"
                  className="form-input"
                />
              </FormField>

              <FormField label="Teléfono" icon={<Phone size={18} />}>
                <input
                  type="tel"
                  placeholder="Ej. 5555-1234"
                  className="form-input"
                />
              </FormField>

              <FormField label="Correo electrónico" icon={<Mail size={18} />}>
                <input
                  type="email"
                  placeholder="Ej. residente@email.com"
                  className="form-input"
                />
              </FormField>

              <FormField
                label="Documento de identificación"
                icon={<BadgeCheck size={18} />}
              >
                <input
                  type="text"
                  placeholder="Ej. DPI"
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
                    Relaciona al residente con una propiedad.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-6 p-6 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Propiedad
                </label>

                <select className="form-input">
                  <option value="">Seleccionar propiedad</option>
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

                <select className="form-input">
                  <option value="">Seleccionar tipo</option>
                  <option>Propietario</option>
                  <option>Inquilino</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Estado
                </label>

                <select className="form-input">
                  <option>Activo</option>
                  <option>Inactivo</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Fecha de ingreso
                </label>

                <input type="date" className="form-input" />
              </div>
            </div>
          </section>

          <div className="flex items-center justify-end gap-3">
            <Link
              href="/residentes"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Cancelar
            </Link>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              <Save size={18} />
              Guardar residente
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
