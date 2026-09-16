"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  FileText,
  ListChecks,
  MapPin,
  Plus,
  Trash2,
  Users,
} from "lucide-react";

type AgendaItem = {
  id: number;
  title: string;
};

export default function EditAssemblyPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    title: "Asamblea General Ordinaria 2026",
    type: "Ordinaria",
    description:
      "Asamblea general para presentar resultados administrativos y financieros, así como discutir proyectos y decisiones de la comunidad.",
    date: "2026-09-25",
    time: "19:00",
    location: "Salón social",
  });

  const [agenda, setAgenda] = useState<AgendaItem[]>([
    {
      id: 1,
      title: "Presentación del informe financiero",
    },
    {
      id: 2,
      title: "Reparación y mantenimiento de áreas comunes",
    },
    {
      id: 3,
      title: "Propuesta para instalación de cámaras adicionales",
    },
    {
      id: 4,
      title: "Otros asuntos",
    },
  ]);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = e.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function handleAgendaChange(id: number, value: string) {
    setAgenda((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              title: value,
            }
          : item
      )
    );
  }

  function addAgendaItem() {
    setAgenda((current) => [
      ...current,
      {
        id: Date.now(),
        title: "",
      },
    ]);
  }

  function removeAgendaItem(id: number) {
    if (agenda.length <= 1) return;

    setAgenda((current) =>
      current.filter((item) => item.id !== id)
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const validAgenda = agenda.filter(
      (item) => item.title.trim() !== ""
    );

    if (validAgenda.length === 0) {
      alert("La asamblea debe tener al menos un punto de agenda.");
      return;
    }

    const updatedAssembly = {
      ...form,
      agenda: validAgenda,
    };

    console.log(
      "Asamblea actualizada:",
      updatedAssembly
    );

    alert("Asamblea actualizada correctamente");

    router.push("/votaciones/asambleas/1");
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Encabezado */}
        <div className="flex items-center gap-4">
          <Link
            href="/votaciones/asambleas/1"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
          >
            <ArrowLeft size={18} />
          </Link>

          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Editar asamblea
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Modifica la información y agenda de la asamblea.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          {/* Información general */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="font-semibold text-slate-900">
                Información general
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Información principal de la asamblea.
              </p>
            </div>

            <div className="space-y-5">
              <FormField
                label="Título de la asamblea"
                icon={<Users size={18} />}
              >
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  className={inputStyles}
                />
              </FormField>

              <FormField
                label="Tipo de asamblea"
                icon={<ListChecks size={18} />}
              >
                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  required
                  className={inputStyles}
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
                label="Descripción"
                icon={<FileText size={18} />}
                textarea
              >
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                  required
                  className={`${inputStyles} resize-none`}
                />
              </FormField>
            </div>
          </section>

          {/* Fecha y lugar */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="font-semibold text-slate-900">
                Fecha y lugar
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Modifica cuándo y dónde se realizará la
                asamblea.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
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
                  className={inputStyles}
                />
              </FormField>

              <FormField
                label="Hora"
                icon={<Clock3 size={18} />}
              >
                <input
                  type="time"
                  name="time"
                  value={form.time}
                  onChange={handleChange}
                  required
                  className={inputStyles}
                />
              </FormField>

              <div className="md:col-span-2">
                <FormField
                  label="Lugar"
                  icon={<MapPin size={18} />}
                >
                  <input
                    type="text"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    required
                    className={inputStyles}
                  />
                </FormField>
              </div>
            </div>
          </section>

          {/* Agenda */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="font-semibold text-slate-900">
                  Agenda
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Modifica los temas que serán tratados durante
                  la asamblea.
                </p>
              </div>

              <button
                type="button"
                onClick={addAgendaItem}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <Plus size={17} />
                Agregar punto
              </button>
            </div>

            <div className="space-y-3">
              {agenda.map((item, index) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-semibold text-slate-600">
                    {index + 1}
                  </div>

                  <div className="relative flex-1">
                    <ListChecks
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) =>
                        handleAgendaChange(
                          item.id,
                          e.target.value
                        )
                      }
                      placeholder={`Punto ${index + 1}`}
                      required
                      className={inputStyles}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      removeAgendaItem(item.id)
                    }
                    disabled={agenda.length <= 1}
                    title="Eliminar punto"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>

            <p className="mt-4 text-xs text-slate-400">
              La asamblea debe conservar al menos un punto de
              agenda.
            </p>
          </section>

          {/* Acciones */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link
              href="/votaciones/asambleas/1"
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancelar
            </Link>

            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              Guardar cambios
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

const inputStyles =
  "w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400";

function FormField({
  label,
  icon,
  children,
  textarea = false,
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  textarea?: boolean;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>

      <div className="relative">
        <div
          className={`pointer-events-none absolute left-4 text-slate-400 ${
            textarea
              ? "top-4"
              : "top-1/2 -translate-y-1/2"
          }`}
        >
          {icon}
        </div>

        {children}
      </div>
    </div>
  );
}