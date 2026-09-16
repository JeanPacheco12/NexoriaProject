"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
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

type EstadoIncidencia =
  | "Pendiente"
  | "En proceso"
  | "Resuelta";

type Prioridad =
  | "Baja"
  | "Media"
  | "Alta";

type Categoria =
  | "Mantenimiento"
  | "Seguridad"
  | "Limpieza"
  | "Servicios"
  | "Convivencia"
  | "Otro";

type Incidencia = {
  id: number;
  titulo: string;
  descripcion: string;
  categoria: Categoria;
  ubicacion: string;
  prioridad: Prioridad;
  estado: EstadoIncidencia;
  fechaReporte: string;
  horaReporte: string;
  reportadoPor: string;
  responsable?: string;
};

const incidencias: Incidencia[] = [
  {
    id: 1,
    titulo: "Fuga de agua en área común",
    descripcion:
      "Se detectó una fuga constante cerca de la jardinera del sector B.",
    categoria: "Mantenimiento",
    ubicacion: "Área verde - Sector B",
    prioridad: "Alta",
    estado: "Pendiente",
    fechaReporte: "2026-09-13",
    horaReporte: "09:15",
    reportadoPor: "Administración",
  },
  {
    id: 2,
    titulo: "Lámpara dañada",
    descripcion:
      "La luminaria del parqueo de visitas dejó de funcionar durante la noche.",
    categoria: "Mantenimiento",
    ubicacion: "Parqueo de visitas",
    prioridad: "Media",
    estado: "En proceso",
    fechaReporte: "2026-09-13",
    horaReporte: "08:40",
    reportadoPor: "Administración",
    responsable: "Personal de mantenimiento",
  },
  {
    id: 3,
    titulo: "Acumulación de basura",
    descripcion:
      "Se encontró acumulación de residuos fuera del área asignada.",
    categoria: "Limpieza",
    ubicacion: "Área de contenedores",
    prioridad: "Media",
    estado: "Pendiente",
    fechaReporte: "2026-09-12",
    horaReporte: "17:30",
    reportadoPor: "Administración",
  },
  {
    id: 4,
    titulo: "Portón secundario no cierra correctamente",
    descripcion:
      "El portón queda parcialmente abierto después de activarse el cierre automático.",
    categoria: "Seguridad",
    ubicacion: "Acceso secundario",
    prioridad: "Alta",
    estado: "Resuelta",
    fechaReporte: "2026-09-11",
    horaReporte: "14:10",
    reportadoPor: "Administración",
    responsable: "Mantenimiento externo",
  },
];

export default function EditarIncidenciaPage() {
  const params = useParams();
  const router = useRouter();

  const id = Number(params.id);

  const incidenciaInicial =
    incidencias.find(
      (incidencia) =>
        incidencia.id === id
    );

  const [errores, setErrores] =
    useState<Record<string, string>>({});

  const [form, setForm] =
    useState({
      titulo:
        incidenciaInicial?.titulo || "",
      categoria:
        incidenciaInicial?.categoria || "",
      ubicacion:
        incidenciaInicial?.ubicacion || "",
      prioridad:
        incidenciaInicial?.prioridad ||
        "Media",
      fechaReporte:
        incidenciaInicial?.fechaReporte ||
        "",
      horaReporte:
        incidenciaInicial?.horaReporte ||
        "",
      reportadoPor:
        incidenciaInicial?.reportadoPor ||
        "",
      descripcion:
        incidenciaInicial?.descripcion ||
        "",
    });

  if (!incidenciaInicial) {
    return (
      <main className="mx-auto max-w-5xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <AlertTriangle
            size={40}
            className="mx-auto text-slate-300"
          />

          <h1 className="mt-4 text-xl font-semibold text-slate-900">
            Incidencia no encontrada
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            El registro solicitado no existe.
          </p>

          <Link
            href="/incidencias"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            <ArrowLeft size={17} />
            Volver a incidencias
          </Link>
        </div>
      </main>
    );
  }

  if (
    incidenciaInicial.estado ===
    "Resuelta"
  ) {
    return (
      <main className="mx-auto max-w-5xl space-y-6">
        <Link
          href={`/incidencias/${incidenciaInicial.id}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft size={18} />
          Volver al detalle
        </Link>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <div className="flex gap-3">
            <AlertTriangle
              size={22}
              className="mt-0.5 shrink-0 text-amber-600"
            />

            <div>
              <h1 className="text-lg font-semibold text-amber-900">
                Esta incidencia no puede editarse
              </h1>

              <p className="mt-2 text-sm leading-6 text-amber-700">
                La incidencia ya fue resuelta y forma parte del historial.
              </p>

              <Link
                href={`/incidencias/${incidenciaInicial.id}`}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-amber-700"
              >
                Ver detalle
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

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
    const nuevosErrores: Record<
      string,
      string
    > = {};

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

    return (
      Object.keys(nuevosErrores)
        .length === 0
    );
  };

  const handleSubmit = (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!validarFormulario())
      return;

    const incidenciaActualizada = {
      ...incidenciaInicial,
      ...form,
    };

    console.log(
      "Incidencia actualizada:",
      incidenciaActualizada
    );

    // Más adelante:
    // PATCH /incidencias/:id

    router.push(
      `/incidencias/${incidenciaInicial.id}`
    );
  };

  return (
    <main className="mx-auto max-w-5xl space-y-6">
      <Link
        href={`/incidencias/${incidenciaInicial.id}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
      >
        <ArrowLeft size={18} />
        Volver al detalle
      </Link>

      {/* ENCABEZADO */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Editar incidencia
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Actualiza la información registrada.
          </p>
        </div>

        <EstadoBadge
          estado={
            incidenciaInicial.estado
          }
        />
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
              Modifica los datos principales de la incidencia.
            </p>
          </div>

          <div className="space-y-5">
            <FormField
              label="Título de la incidencia"
              icon={
                <AlertTriangle
                  size={18}
                />
              }
            >
              <input
                type="text"
                name="titulo"
                value={form.titulo}
                onChange={handleChange}
                className={inputClass(
                  !!errores.titulo
                )}
              />

              <ErrorMessage
                mensaje={
                  errores.titulo
                }
              />
            </FormField>

            <div className="grid gap-5 md:grid-cols-2">
              <FormField
                label="Categoría"
                icon={
                  <Tags size={18} />
                }
              >
                <select
                  name="categoria"
                  value={
                    form.categoria
                  }
                  onChange={
                    handleChange
                  }
                  className={inputClass(
                    !!errores.categoria
                  )}
                >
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
                  mensaje={
                    errores.categoria
                  }
                />
              </FormField>

              <FormField
                label="Ubicación"
                icon={
                  <MapPin size={18} />
                }
              >
                <input
                  type="text"
                  name="ubicacion"
                  value={
                    form.ubicacion
                  }
                  onChange={
                    handleChange
                  }
                  className={inputClass(
                    !!errores.ubicacion
                  )}
                />

                <ErrorMessage
                  mensaje={
                    errores.ubicacion
                  }
                />
              </FormField>
            </div>

            <FormField
              label="Descripción"
              icon={
                <FileText size={18} />
              }
            >
              <textarea
                name="descripcion"
                value={
                  form.descripcion
                }
                onChange={
                  handleChange
                }
                rows={5}
                className={`${inputClass(
                  !!errores.descripcion
                )} resize-none`}
              />

              <ErrorMessage
                mensaje={
                  errores.descripcion
                }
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
              Actualiza la prioridad si la situación ha cambiado.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              label="Prioridad"
              icon={
                <Flag size={18} />
              }
            >
              <select
                name="prioridad"
                value={
                  form.prioridad
                }
                onChange={
                  handleChange
                }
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
                mensaje={
                  errores.prioridad
                }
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
              Información relacionada con el registro inicial.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <FormField
              label="Fecha"
              icon={
                <CalendarDays
                  size={18}
                />
              }
            >
              <input
                type="date"
                name="fechaReporte"
                value={
                  form.fechaReporte
                }
                onChange={
                  handleChange
                }
                className={inputClass(
                  !!errores.fechaReporte
                )}
              />

              <ErrorMessage
                mensaje={
                  errores.fechaReporte
                }
              />
            </FormField>

            <FormField
              label="Hora"
              icon={
                <Clock3 size={18} />
              }
            >
              <input
                type="time"
                name="horaReporte"
                value={
                  form.horaReporte
                }
                onChange={
                  handleChange
                }
                className={inputClass(
                  !!errores.horaReporte
                )}
              />

              <ErrorMessage
                mensaje={
                  errores.horaReporte
                }
              />
            </FormField>

            <FormField
              label="Registrado por"
              icon={
                <User size={18} />
              }
            >
              <input
                type="text"
                name="reportadoPor"
                value={
                  form.reportadoPor
                }
                onChange={
                  handleChange
                }
                className={inputClass(
                  !!errores.reportadoPor
                )}
              />

              <ErrorMessage
                mensaje={
                  errores.reportadoPor
                }
              />
            </FormField>
          </div>
        </section>

        {/* AVISO */}
        <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
          <p className="text-sm text-blue-700">
            Editar la información no cambiará el estado actual de la incidencia.
          </p>
        </div>

        {/* BOTONES */}
        <div className="flex justify-end gap-3">
          <Link
            href={`/incidencias/${incidenciaInicial.id}`}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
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

function EstadoBadge({
  estado,
}: {
  estado: EstadoIncidencia;
}) {
  const estilos = {
    Pendiente:
      "bg-amber-50 text-amber-700",
    "En proceso":
      "bg-blue-50 text-blue-700",
    Resuelta:
      "bg-emerald-50 text-emerald-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${estilos[estado]}`}
    >
      {estado}
    </span>
  );
}

function inputClass(
  tieneError = false
) {
  return `w-full rounded-xl border py-2.5 pl-11 pr-4 text-sm text-slate-700 outline-none transition ${
    tieneError
      ? "border-rose-400 focus:border-rose-500"
      : "border-slate-200 focus:border-slate-400"
  }`;
}