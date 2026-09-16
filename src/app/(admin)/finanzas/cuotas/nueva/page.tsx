"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CircleDollarSign,
  FileText,
  Home,
  ReceiptText,
} from "lucide-react";

export default function NewFeePage() {
  const [form, setForm] = useState({
    type: "Ordinaria",
    concept: "",
    amount: "",
    appliesTo: "Todas",
    property: "",
    dueDate: "",
  });

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = event.target;

    setForm({
      ...form,
      [name]: value,
      ...(name === "appliesTo" && value === "Todas"
        ? { property: "" }
        : {}),
    });
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    alert("Cuota generada correctamente");
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <Link
            href="/finanzas"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
          >
            <ArrowLeft size={17} />
            Volver a finanzas
          </Link>

          <div className="mt-4">
            <h1 className="text-2xl font-semibold text-slate-900">
              Generar cuota
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Crea una nueva cuota para las propiedades del residencial.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="grid gap-6 md:grid-cols-2">
            <FormField
              label="Tipo de cuota"
              icon={<ReceiptText size={18} />}
            >
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none focus:border-slate-400"
              >
                <option value="Ordinaria">
                  Ordinaria
                </option>

                <option value="Extraordinaria">
                  Extraordinaria
                </option>
              </select>
            </FormField>

            <FormField
              label="Monto"
              icon={<CircleDollarSign size={18} />}
            >
              <input
                type="number"
                name="amount"
                value={form.amount}
                onChange={handleChange}
                placeholder="500.00"
                min="0"
                step="0.01"
                required
                className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-400"
              />
            </FormField>

            <div className="md:col-span-2">
              <FormField
                label="Concepto"
                icon={<FileText size={18} />}
              >
                <input
                  type="text"
                  name="concept"
                  value={form.concept}
                  onChange={handleChange}
                  placeholder="Ej. Cuota de mantenimiento - Septiembre"
                  required
                  className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-400"
                />
              </FormField>
            </div>

            <FormField
              label="Aplicar a"
              icon={<Home size={18} />}
            >
              <select
                name="appliesTo"
                value={form.appliesTo}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none focus:border-slate-400"
              >
                <option value="Todas">
                  Todas las propiedades
                </option>

                <option value="Especifica">
                  Propiedad específica
                </option>
              </select>
            </FormField>

            <FormField
              label="Propiedad"
              icon={<Home size={18} />}
            >
              <select
                name="property"
                value={form.property}
                onChange={handleChange}
                disabled={form.appliesTo === "Todas"}
                required={form.appliesTo === "Especifica"}
                className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none focus:border-slate-400 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
              >
                <option value="">
                  {form.appliesTo === "Todas"
                    ? "No aplica"
                    : "Seleccionar propiedad"}
                </option>

                <option value="A-01">
                  A-01 - Carlos López
                </option>

                <option value="A-02">
                  A-02 - Ana Martínez
                </option>

                <option value="B-04">
                  B-04 - Luis Herrera
                </option>

                <option value="B-05">
                  B-05 - María Gómez
                </option>
              </select>
            </FormField>

            <div className="md:col-span-2">
              <FormField
                label="Fecha de vencimiento"
                icon={<CalendarDays size={18} />}
              >
                <input
                  type="date"
                  name="dueDate"
                  value={form.dueDate}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none focus:border-slate-400"
                />
              </FormField>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <Link
              href="/finanzas"
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancelar
            </Link>

            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              Generar cuota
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