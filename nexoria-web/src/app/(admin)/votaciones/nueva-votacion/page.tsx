"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  FileText,
  Link2,
  Plus,
  Trash2,
  Vote,
} from "lucide-react";

type VotingOption = {
  id: number;
  text: string;
};

const assemblies = [
  {
    id: 1,
    title: "Asamblea General Ordinaria 2026",
  },
  {
    id: 2,
    title: "Asamblea Extraordinaria",
  },
];

export default function NewVotingPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: "",
    description: "",
    assemblyId: "",
    startDate: "",
    startTime: "",
    endDate: "",
    endTime: "",
  });

  const [options, setOptions] = useState<VotingOption[]>([
    {
      id: 1,
      text: "A favor",
    },
    {
      id: 2,
      text: "En contra",
    },
    {
      id: 3,
      text: "Abstención",
    },
  ]);

  const [dateError, setDateError] = useState("");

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

    if (
      name === "startDate" ||
      name === "startTime" ||
      name === "endDate" ||
      name === "endTime"
    ) {
      setDateError("");
    }
  }

  function handleOptionChange(id: number, value: string) {
    setOptions((current) =>
      current.map((option) =>
        option.id === id
          ? {
              ...option,
              text: value,
            }
          : option
      )
    );
  }

  function addOption() {
    setOptions((current) => [
      ...current,
      {
        id: Date.now(),
        text: "",
      },
    ]);
  }

  function removeOption(id: number) {
    if (options.length <= 2) return;

    setOptions((current) =>
      current.filter((option) => option.id !== id)
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setDateError("");

    const validOptions = options.filter(
      (option) => option.text.trim() !== ""
    );

    if (validOptions.length < 2) {
      alert("La votación debe tener al menos dos opciones.");
      return;
    }

    const start = new Date(
      `${form.startDate}T${form.startTime}`
    );

    const end = new Date(
      `${form.endDate}T${form.endTime}`
    );

    if (end <= start) {
      setDateError(
        "La fecha y hora de cierre deben ser posteriores al inicio de la votación."
      );
      return;
    }

    const voting = {
      ...form,
      assemblyId:
        form.assemblyId === ""
          ? null
          : Number(form.assemblyId),
      options: validOptions,
      status: "Programada",
    };

    console.log("Nueva votación:", voting);

    alert("Votación registrada correctamente");

    router.push("/votaciones");
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Encabezado */}
        <div className="flex items-center gap-4">
          <Link
            href="/votaciones"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
          >
            <ArrowLeft size={18} />
          </Link>

          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Nueva votación
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Crea una consulta para que los residentes puedan
              participar en una decisión.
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
                Define la decisión que será sometida a votación.
              </p>
            </div>

            <div className="space-y-5">
              <FormField
                label="Título de la votación"
                icon={<Vote size={18} />}
              >
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Ej. Instalación de cámaras adicionales"
                  required
                  className={inputStyles}
                />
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
                  placeholder="Describe la propuesta o decisión que será sometida a votación..."
                  rows={4}
                  required
                  className={`${inputStyles} resize-none`}
                />
              </FormField>
            </div>
          </section>

          {/* Asociación con asamblea */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="font-semibold text-slate-900">
                Asamblea asociada
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                La votación puede pertenecer a una asamblea o
                realizarse de forma independiente.
              </p>
            </div>

            <FormField
              label="Asamblea"
              icon={<Link2 size={18} />}
            >
              <select
                name="assemblyId"
                value={form.assemblyId}
                onChange={handleChange}
                className={inputStyles}
              >
                <option value="">
                  Sin asamblea asociada
                </option>

                {assemblies.map((assembly) => (
                  <option
                    key={assembly.id}
                    value={assembly.id}
                  >
                    {assembly.title}
                  </option>
                ))}
              </select>
            </FormField>
          </section>

          {/* Opciones */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="font-semibold text-slate-900">
                  Opciones de voto
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Define las opciones que estarán disponibles
                  para los residentes.
                </p>
              </div>

              <button
                type="button"
                onClick={addOption}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <Plus size={17} />
                Agregar opción
              </button>
            </div>

            <div className="space-y-3">
              {options.map((option, index) => (
                <div
                  key={option.id}
                  className="flex items-center gap-3"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-semibold text-slate-600">
                    {index + 1}
                  </div>

                  <div className="relative flex-1">
                    <Vote
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="text"
                      value={option.text}
                      onChange={(e) =>
                        handleOptionChange(
                          option.id,
                          e.target.value
                        )
                      }
                      placeholder={`Opción ${index + 1}`}
                      required
                      className={inputStyles}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      removeOption(option.id)
                    }
                    disabled={options.length <= 2}
                    title="Eliminar opción"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>

            <p className="mt-4 text-xs text-slate-400">
              Una votación debe tener al menos dos opciones.
            </p>
          </section>

          {/* Vigencia */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="font-semibold text-slate-900">
                Vigencia de la votación
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Define el período durante el cual se podrán
                registrar votos.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Inicio */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-slate-700">
                  Inicio
                </h3>

                <FormField
                  label="Fecha de inicio"
                  icon={<CalendarDays size={18} />}
                >
                  <input
                    type="date"
                    name="startDate"
                    value={form.startDate}
                    onChange={handleChange}
                    required
                    className={inputStyles}
                  />
                </FormField>

                <FormField
                  label="Hora de inicio"
                  icon={<Clock3 size={18} />}
                >
                  <input
                    type="time"
                    name="startTime"
                    value={form.startTime}
                    onChange={handleChange}
                    required
                    className={inputStyles}
                  />
                </FormField>
              </div>

              {/* Cierre */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-slate-700">
                  Cierre
                </h3>

                <FormField
                  label="Fecha de cierre"
                  icon={<CalendarDays size={18} />}
                >
                  <input
                    type="date"
                    name="endDate"
                    value={form.endDate}
                    onChange={handleChange}
                    required
                    className={inputStyles}
                  />
                </FormField>

                <FormField
                  label="Hora de cierre"
                  icon={<Clock3 size={18} />}
                >
                  <input
                    type="time"
                    name="endTime"
                    value={form.endTime}
                    onChange={handleChange}
                    required
                    className={inputStyles}
                  />
                </FormField>
              </div>
            </div>

            {/* Error de fechas */}
            {dateError && (
              <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                <p className="text-sm font-medium text-red-700">
                  {dateError}
                </p>
              </div>
            )}
          </section>

          {/* Acciones */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link
              href="/votaciones"
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancelar
            </Link>

            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              Crear votación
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