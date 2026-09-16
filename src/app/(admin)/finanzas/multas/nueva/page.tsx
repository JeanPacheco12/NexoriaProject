"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CircleDollarSign,
  FileText,
  Home,
} from "lucide-react";

export default function NewFinePage() {
  const [form, setForm] = useState({
    property: "",
    reason: "",
    amount: "",
    date: "",
  });

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = event.target;

    setForm({
      ...form,
      [name]: value,
    });
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    alert(`Multa registrada para la propiedad ${form.property}`);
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
              Registrar multa
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Agrega una multa al estado de cuenta de una propiedad.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="grid gap-6 md:grid-cols-2">

            <FormField
              label="Propiedad"
              icon={<Home size={18} />}
            >
              <select
                name="property"
                value={form.property}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none transition focus:border-slate-400"
              >
                <option value="">
                  Seleccionar propiedad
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

            <FormField
              label="Monto"
              icon={<CircleDollarSign size={18} />}
            >
              <input
                type="number"
                name="amount"
                value={form.amount}
                onChange={handleChange}
                placeholder="250.00"
                min="0"
                step="0.01"
                required
                className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
              />
            </FormField>

            <div className="md:col-span-2">
              <FormField
                label="Motivo"
                icon={<FileText size={18} />}
              >
                <input
                  type="text"
                  name="reason"
                  value={form.reason}
                  onChange={handleChange}
                  placeholder="Ej. Incumplimiento de reglamento"
                  required
                  className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
                />
              </FormField>
            </div>

            <div className="md:col-span-2">
              <FormField
                label="Fecha"
                icon={<CalendarDays size={18} />}
              >
                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none transition focus:border-slate-400"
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
              Registrar multa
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