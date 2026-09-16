"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  AlertTriangle,
  Tags,
  MapPin,
  Flag,
  CalendarDays,
  Clock3,
  User,
  FileText,
} from "lucide-react";

export default function NuevaIncidenciaPage() {
  const router = useRouter();

  const [errores, setErrores] =
    useState<Record<string, string>>({});

  const [form, setForm] = useState({
    titulo: "",
    categoria: "",
    ubicacion: "",
    prioridad: "Media",
    fechaReporte: "",
    horaReporte: "",
    reportadoPor: "Administración",
    descripcion: "",
  });

  const handleChange = (
    e:
      | React.ChangeEvent<HTMLInputElement>
      | React.ChangeEvent<HTMLSelectElement>
      | React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrores((prev) => {
      const nuevos = { ...prev };
      delete nuevos[name];
      return nuevos;
    });
  };

  const validarFormulario = () => {
    const nuevosErrores: Record<string, string> = {};

    if (!form.titulo.trim()) {
      nuevosErrores.titulo =
        "Ingresa un título para la incidencia.";
    }

    if (!form.categoria) {
      nuevosErrores.categoria =
        "Selecciona una categoría.";
    }

    if (!form.ubicacion.trim()) {
      nuevosErrores.ubicacion =
        "Indica dónde ocurrió la incidencia.";
    }

    if (!form.prioridad) {
      nuevosErrores.prioridad =
        "Selecciona una prioridad.";
    }

    if (!form.fechaReporte) {
      nuevosErrores.fechaReporte =
        "Selecciona la fecha del reporte.";
    }

    if (!form.horaReporte) {
      nuevosErrores.horaReporte =
        "Selecciona la hora del reporte.";
    }

    if (!form.reportadoPor.trim()) {
      nuevosErrores.reportadoPor =
        "Indica quién registró la incidencia.";
    }

    if (!form.descripcion.trim()) {
      nuevosErrores.descripcion =
        "Describe la incidencia.";
    }

    setErrores(nuevosErrores);

    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!validarFormulario()) return;

    const nuevaIncidencia = {
      ...form,
      estado: "Pendiente",
      responsable: null,
    };

    console.log(
      "Nueva incidencia:",
      nuevaIncidencia
    );

    // Más adelante:
    // POST /incidencias

    router.push("/incidencias");
  };

  return (
    <main className="mx-auto max-w-5xl space-y-6">
      {/* VOLVER */}
      <Link
        href="/incidencias"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
      >
        <ArrowLeft size={18} />
        Volver a incidencias
      </Link>

      {/* ENCABEZADO */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Nueva incidencia
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Registra una situación que requiera atención o seguimiento.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        {/* INFORMACIÓN GENERAL */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">
              Información general
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Describe brevemente qué ocurrió y dónde.
            </p>
          </div>

          <div className="space-y-5">
            <FormField
              label="Título de la incidencia"
              icon={<AlertTriangle size={18} />}
            >
              <input
                type="text"
                name="titulo"
                value={form.titulo}
                onChange={handleChange}
                placeholder="Ej. Fuga de agua en área común"
                className={inputClass(
                  !!errores.titulo
                )}
              />

              <ErrorMessage
                mensaje={errores.titulo}
              />
            </FormField>

            <div className="grid gap-5 md:grid-cols-2">
              <FormField
                label="Categoría"
                icon={<Tags size={18} />}
              >
                <select
                  name="categoria"
                  value={form.categoria}
                  onChange={handleChange}
                  className={inputClass(
                    !!errores.categoria
                  )}
                >
                  <option value="">
                    Selecciona una categoría
                  </option>

                  <option value="Mantenimiento">
                    Mantenimiento
                  </option>

                  <option value="Seguridad">
                    Seguridad
                  </option>

                  <option value="Limpieza">
                    Limpieza
                  </option>

                  <option value="Servicios">
                    Servicios
                  </option>

                  <option value="Convivencia">
                    Convivencia
                  </option>

                  <option value="Otro">
                    Otro
                  </option>
                </select>

                <ErrorMessage
                  mensaje={errores.categoria}
                />
              </FormField>

              <FormField
                label="Ubicación"
                icon={<MapPin size={18} />}
              >
                <input
                  type="text"
                  name="ubicacion"
                  value={form.ubicacion}
                  onChange={handleChange}
                  placeholder="Ej. Área verde - Sector B"
                  className={inputClass(
                    !!errores.ubicacion
                  )}
                />

                <ErrorMessage
                  mensaje={errores.ubicacion}
                />
              </FormField>
            </div>

            <FormField
              label="Descripción"
              icon={<FileText size={18} />}
            >
              <textarea
                name="descripcion"
                value={form.descripcion}
                onChange={handleChange}
                rows={5}
                placeholder="Describe lo ocurrido y cualquier información relevante..."
                className={`${inputClass(
                  !!errores.descripcion
                )} resize-none`}
              />

              <ErrorMessage
                mensaje={errores.descripcion}
              />
            </FormField>
          </div>
        </section>

        {/* CLASIFICACIÓN */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">
              Clasificación
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Define qué tan urgente es atender la incidencia.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              label="Prioridad"
              icon={<Flag size={18} />}
            >
              <select
                name="prioridad"
                value={form.prioridad}
                onChange={handleChange}
                className={inputClass(
                  !!errores.prioridad
                )}
              >
                <option value="Baja">
                  Baja
                </option>

                <option value="Media">
                  Media
                </option>

                <option value="Alta">
                  Alta
                </option>
              </select>

              <ErrorMessage
                mensaje={errores.prioridad}
              />
            </FormField>
          </div>
        </section>

        {/* REPORTE */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">
              Registro del reporte
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Registra cuándo se detectó o reportó la incidencia.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <FormField
              label="Fecha"
              icon={<CalendarDays size={18} />}
            >
              <input
                type="date"
                name="fechaReporte"
                value={form.fechaReporte}
                onChange={handleChange}
                className={inputClass(
                  !!errores.fechaReporte
                )}
              />

              <ErrorMessage
                mensaje={errores.fechaReporte}
              />
            </FormField>

            <FormField
              label="Hora"
              icon={<Clock3 size={18} />}
            >
              <input
                type="time"
                name="horaReporte"
                value={form.horaReporte}
                onChange={handleChange}
                className={inputClass(
                  !!errores.horaReporte
                )}
              />

              <ErrorMessage
                mensaje={errores.horaReporte}
              />
            </FormField>

            <FormField
              label="Registrado por"
              icon={<User size={18} />}
            >
              <input
                type="text"
                name="reportadoPor"
                value={form.reportadoPor}
                onChange={handleChange}
                className={inputClass(
                  !!errores.reportadoPor
                )}
              />

              <ErrorMessage
                mensaje={errores.reportadoPor}
              />
            </FormField>
          </div>
        </section>

        {/* ESTADO */}
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-sm font-medium text-amber-800">
            La incidencia será registrada como Pendiente.
          </p>

          <p className="mt-1 text-xs text-amber-700">
            Posteriormente podrá asignarse un responsable e iniciar su atención.
          </p>
        </div>

        {/* BOTONES */}
        <div className="flex justify-end gap-3">
          <Link
            href="/incidencias"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancelar
          </Link>

          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Registrar incidencia
          </button>
        </div>
      </form>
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
        <div className="pointer-events-none absolute left-3 top-[13px] z-10 text-slate-400">
          {icon}
        </div>

        {children}
      </div>
    </div>
  );
}

function ErrorMessage({
  mensaje,
}: {
  mensaje?: string;
}) {
  if (!mensaje) return null;

  return (
    <p className="mt-1.5 text-xs font-medium text-rose-600">
      {mensaje}
    </p>
  );
}

function inputClass(tieneError = false) {
  return `w-full rounded-xl border py-2.5 pl-11 pr-4 text-sm text-slate-700 outline-none transition ${
    tieneError
      ? "border-rose-400 focus:border-rose-500"
      : "border-slate-200 focus:border-slate-400"
  }`;
}