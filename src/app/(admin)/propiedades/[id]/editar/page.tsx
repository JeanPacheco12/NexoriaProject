"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Building2,
  Home,
  Save,
  UserRound,
} from "lucide-react";

const property = {
  id: 1,
  code: "A-01",
  type: "Casa",
  status: "Ocupada",
  owner: "Carlos López",
};

export default function EditPropertyPage() {
  const [form, setForm] = useState({
    code: property.code,
    type: property.type,
    status: property.status,
    owner: property.owner,
  });

  function handleChange(
    event:
        | React.ChangeEvent<HTMLInputElement>
        | React.ChangeEvent<HTMLSelectElement>
    ) {
    const { name, value } = event.target;

    setForm((current) => {
        if (name === "status" && value === "Disponible") {
        return {
            ...current,
            status: value,
            owner: "",
        };
        }

        return {
        ...current,
        [name]: value,
        };
    });
    }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    alert(`Cambios guardados para la propiedad ${form.code}`);
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center gap-4">
          <Link
            href={`/propiedades/${property.id}`}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
          >
            <ArrowLeft size={18} />
          </Link>

          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Editar propiedad
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Actualiza la información de la propiedad {property.code}.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              label="Código o número"
              icon={<Home size={18} />}
            >
              <input
                name="code"
                value={form.code}
                onChange={handleChange}
                placeholder="Ej. A-01"
                required
                className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none transition focus:border-slate-400"
              />
            </FormField>

            <FormField
              label="Tipo de propiedad"
              icon={<Building2 size={18} />}
            >
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pr-4 text-sm text-slate-900 outline-none transition focus:border-slate-400"
              >
                <option value="Casa">Casa</option>
                <option value="Apartamento">Apartamento</option>
              </select>
            </FormField>

            <FormField
              label="Estado"
              icon={<Home size={18} />}
            >
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pr-4 text-sm text-slate-900 outline-none transition focus:border-slate-400"
              >
                <option value="Disponible">
                  Disponible
                </option>

                <option value="Ocupada">
                  Ocupada
                </option>
              </select>
            </FormField>

            <FormField
            label="Propietario"
            icon={<UserRound size={18} />}
            >
            <input
                name="owner"
                value={form.owner}
                onChange={handleChange}
                placeholder={
                form.status === "Disponible"
                    ? "No aplica para propiedad disponible"
                    : "Nombre del propietario"
                }
                disabled={form.status === "Disponible"}
                className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none transition focus:border-slate-400 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
            />
            </FormField>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <Link
              href={`/propiedades/${property.id}`}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancelar
            </Link>

            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              <Save size={17} />
              Guardar cambios
            </button>
          </div>
        </form>
      </div>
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
        <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
          {icon}
        </div>

        <div className="[&>input]:pl-11 [&>select]:pl-11">
          {children}
        </div>
      </div>
    </div>
  );
}

