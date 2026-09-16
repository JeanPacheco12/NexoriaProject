"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  AlertTriangle,
  MapPin,
  Tags,
  Flag,
  CalendarDays,
  Clock3,
  User,
  FileText,
  Pencil,
  Wrench,
  CheckCircle2,
  X,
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
  fechaInicio?: string;
  horaInicio?: string;

  fechaResolucion?: string;
  horaResolucion?: string;
  resolucion?: string;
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
    fechaReporte: "13/09/2026",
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
    fechaReporte: "13/09/2026",
    horaReporte: "08:40",
    reportadoPor: "Administración",
    responsable: "Personal de mantenimiento",
    fechaInicio: "13/09/2026",
    horaInicio: "10:00",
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
    fechaReporte: "12/09/2026",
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
    fechaReporte: "11/09/2026",
    horaReporte: "14:10",
    reportadoPor: "Administración",
    responsable: "Mantenimiento externo",
    fechaInicio: "11/09/2026",
    horaInicio: "15:00",
    fechaResolucion: "11/09/2026",
    horaResolucion: "17:45",
    resolucion:
      "Se ajustó el sensor de cierre y se calibró nuevamente el motor del portón.",
  },
  {
    id: 5,
    titulo: "Ruido excesivo en área social",
    descripcion:
      "Se recibió reporte de música a volumen alto fuera del horario permitido.",
    categoria: "Convivencia",
    ubicacion: "Salón social",
    prioridad: "Baja",
    estado: "Resuelta",
    fechaReporte: "10/09/2026",
    horaReporte: "21:30",
    reportadoPor: "Administración",
    responsable: "Administración",
    fechaInicio: "10/09/2026",
    horaInicio: "21:40",
    fechaResolucion: "10/09/2026",
    horaResolucion: "22:00",
    resolucion:
      "Se notificó a los responsables de la reservación y se redujo el volumen.",
  },
];

export default function DetalleIncidenciaPage() {
  const params = useParams();
  const id = Number(params.id);

  const incidenciaInicial = incidencias.find(
    (incidencia) => incidencia.id === id
  );

  const [incidencia, setIncidencia] =
    useState<Incidencia | null>(
      incidenciaInicial || null
    );

  const [
    mostrarModalAtencion,
    setMostrarModalAtencion,
  ] = useState(false);

  const [
    mostrarModalResolucion,
    setMostrarModalResolucion,
  ] = useState(false);

  const [responsable, setResponsable] =
    useState("");

  const [errorResponsable, setErrorResponsable] =
    useState("");

  const [resolucion, setResolucion] =
    useState("");

  const [errorResolucion, setErrorResolucion] =
    useState("");

  if (!incidencia) {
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

  const abrirModalAtencion = () => {
    setResponsable(
      incidencia.responsable || ""
    );

    setErrorResponsable("");
    setMostrarModalAtencion(true);
  };

  const cerrarModalAtencion = () => {
    setMostrarModalAtencion(false);
    setErrorResponsable("");
  };

  const iniciarAtencion = () => {
    if (!responsable.trim()) {
      setErrorResponsable(
        "Indica quién será responsable de atender la incidencia."
      );

      return;
    }

    const ahora = new Date();

    const fecha = ahora.toLocaleDateString(
      "es-GT",
      {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }
    );

    const hora = ahora.toLocaleTimeString(
      "en-GB",
      {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }
    );

    setIncidencia((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        estado: "En proceso",
        responsable: responsable.trim(),
        fechaInicio: fecha,
        horaInicio: hora,
      };
    });

    console.log("Atención iniciada:", {
      incidenciaId: incidencia.id,
      responsable: responsable.trim(),
      fechaInicio: fecha,
      horaInicio: hora,
    });

    // Más adelante:
    // PATCH /incidencias/:id/iniciar

    setMostrarModalAtencion(false);
  };

  const abrirModalResolucion = () => {
    setResolucion("");
    setErrorResolucion("");
    setMostrarModalResolucion(true);
  };

  const cerrarModalResolucion = () => {
    setMostrarModalResolucion(false);
    setResolucion("");
    setErrorResolucion("");
  };

  const resolverIncidencia = () => {
    if (!resolucion.trim()) {
      setErrorResolucion(
        "Describe cómo fue resuelta la incidencia."
      );

      return;
    }

    const ahora = new Date();

    const fecha = ahora.toLocaleDateString(
      "es-GT",
      {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }
    );

    const hora = ahora.toLocaleTimeString(
      "en-GB",
      {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }
    );

    setIncidencia((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        estado: "Resuelta",
        fechaResolucion: fecha,
        horaResolucion: hora,
        resolucion: resolucion.trim(),
      };
    });

    console.log("Incidencia resuelta:", {
      incidenciaId: incidencia.id,
      resolucion: resolucion.trim(),
      fechaResolucion: fecha,
      horaResolucion: hora,
    });

    // Más adelante:
    // PATCH /incidencias/:id/resolver

    cerrarModalResolucion();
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">
              Detalle de incidencia
            </h1>

            <EstadoBadge
              estado={incidencia.estado}
            />

            <PrioridadBadge
              prioridad={incidencia.prioridad}
            />
          </div>

          <p className="mt-2 text-sm text-slate-500">
            {incidencia.titulo}
          </p>
        </div>

        {incidencia.estado !== "Resuelta" && (
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/incidencias/${incidencia.id}/editar`}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Pencil size={17} />
              Editar información
            </Link>

            {incidencia.estado === "Pendiente" && (
              <button
                onClick={abrirModalAtencion}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
              >
                <Wrench size={17} />
                Iniciar atención
              </button>
            )}

            {incidencia.estado === "En proceso" && (
              <button
                onClick={abrirModalResolucion}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700"
              >
                <CheckCircle2 size={17} />
                Marcar como resuelta
              </button>
            )}
          </div>
        )}
      </div>

      {/* INFORMACIÓN GENERAL */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-900">
            Información general
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Información registrada sobre la incidencia.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Dato
            icon={<AlertTriangle size={18} />}
            etiqueta="Incidencia"
            valor={incidencia.titulo}
          />

          <Dato
            icon={<Tags size={18} />}
            etiqueta="Categoría"
            valor={incidencia.categoria}
          />

          <Dato
            icon={<MapPin size={18} />}
            etiqueta="Ubicación"
            valor={incidencia.ubicacion}
          />

          <Dato
            icon={<Flag size={18} />}
            etiqueta="Prioridad"
            valor={incidencia.prioridad}
          />
        </div>

        <div className="mt-6 border-t border-slate-100 pt-6">
          <div className="flex gap-3">
            <div className="mt-0.5 rounded-lg bg-slate-100 p-2 text-slate-500">
              <FileText size={18} />
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Descripción
              </p>

              <p className="mt-1 text-sm leading-6 text-slate-700">
                {incidencia.descripcion}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* REPORTE */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-900">
            Registro del reporte
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Datos registrados cuando se creó la incidencia.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Dato
            icon={<CalendarDays size={18} />}
            etiqueta="Fecha del reporte"
            valor={incidencia.fechaReporte}
          />

          <Dato
            icon={<Clock3 size={18} />}
            etiqueta="Hora del reporte"
            valor={incidencia.horaReporte}
          />

          <Dato
            icon={<User size={18} />}
            etiqueta="Registrado por"
            valor={incidencia.reportadoPor}
          />
        </div>
      </section>

      {/* ATENCIÓN */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-900">
            Atención y seguimiento
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Seguimiento del trabajo realizado sobre la incidencia.
          </p>
        </div>

        {incidencia.estado === "Pendiente" && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
            <div className="flex gap-3">
              <Clock3
                size={20}
                className="mt-0.5 shrink-0 text-amber-600"
              />

              <div>
                <p className="text-sm font-semibold text-amber-800">
                  Pendiente de atención
                </p>

                <p className="mt-1 text-sm text-amber-700">
                  La incidencia todavía no tiene un responsable asignado.
                </p>
              </div>
            </div>
          </div>
        )}

        {incidencia.estado === "En proceso" && (
          <div className="space-y-5">
            <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-4">
              <div className="flex gap-3">
                <Wrench
                  size={20}
                  className="mt-0.5 shrink-0 text-blue-600"
                />

                <div>
                  <p className="text-sm font-semibold text-blue-800">
                    Atención en proceso
                  </p>

                  <p className="mt-1 text-sm text-blue-700">
                    La incidencia ya está siendo atendida.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Dato
                icon={<User size={18} />}
                etiqueta="Responsable"
                valor={incidencia.responsable || "-"}
              />

              <Dato
                icon={<CalendarDays size={18} />}
                etiqueta="Inicio de atención"
                valor={incidencia.fechaInicio || "-"}
              />

              <Dato
                icon={<Clock3 size={18} />}
                etiqueta="Hora de inicio"
                valor={incidencia.horaInicio || "-"}
              />
            </div>
          </div>
        )}

        {incidencia.estado === "Resuelta" && (
          <div className="space-y-5">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4">
              <div className="flex gap-3">
                <CheckCircle2
                  size={20}
                  className="mt-0.5 shrink-0 text-emerald-600"
                />

                <div>
                  <p className="text-sm font-semibold text-emerald-800">
                    Incidencia resuelta
                  </p>

                  <p className="mt-1 text-sm text-emerald-700">
                    La incidencia fue cerrada y forma parte del historial.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Dato
                icon={<User size={18} />}
                etiqueta="Responsable"
                valor={incidencia.responsable || "-"}
              />

              <Dato
                icon={<CalendarDays size={18} />}
                etiqueta="Inicio de atención"
                valor={incidencia.fechaInicio || "-"}
              />

              <Dato
                icon={<Clock3 size={18} />}
                etiqueta="Hora de inicio"
                valor={incidencia.horaInicio || "-"}
              />

              <Dato
                icon={<CalendarDays size={18} />}
                etiqueta="Fecha de resolución"
                valor={incidencia.fechaResolucion || "-"}
              />

              <Dato
                icon={<Clock3 size={18} />}
                etiqueta="Hora de resolución"
                valor={incidencia.horaResolucion || "-"}
              />
            </div>

            <div className="border-t border-slate-100 pt-5">
              <div className="flex gap-3">
                <div className="mt-0.5 rounded-lg bg-slate-100 p-2 text-slate-500">
                  <FileText size={18} />
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Resolución
                  </p>

                  <p className="mt-1 text-sm leading-6 text-slate-700">
                    {incidencia.resolucion ||
                      "Sin información de resolución."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* MODAL INICIAR ATENCIÓN */}
      {mostrarModalAtencion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Iniciar atención
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Asigna quién será responsable de atender la incidencia.
                </p>
              </div>

              <button
                onClick={cerrarModalAtencion}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="rounded-xl bg-slate-50 px-4 py-3">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Incidencia
                </p>

                <p className="mt-1 text-sm font-medium text-slate-800">
                  {incidencia.titulo}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {incidencia.ubicacion}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Responsable
                </label>

                <input
                  type="text"
                  value={responsable}
                  onChange={(e) => {
                    setResponsable(e.target.value);
                    setErrorResponsable("");
                  }}
                  placeholder="Ej. Personal de mantenimiento"
                  className={`w-full rounded-xl border px-4 py-2.5 text-sm text-slate-700 outline-none transition ${
                    errorResponsable
                      ? "border-rose-400 focus:border-rose-500"
                      : "border-slate-200 focus:border-slate-400"
                  }`}
                />

                {errorResponsable && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">
                    {errorResponsable}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
                <p className="text-xs text-blue-700">
                  Al iniciar la atención, el estado cambiará automáticamente de Pendiente a En proceso.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 p-6">
              <button
                onClick={cerrarModalAtencion}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Cancelar
              </button>

              <button
                onClick={iniciarAtencion}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
              >
                <Wrench size={17} />
                Iniciar atención
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL RESOLVER */}
      {mostrarModalResolucion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Resolver incidencia
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Registra cómo fue solucionada antes de cerrarla.
                </p>
              </div>

              <button
                onClick={cerrarModalResolucion}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="rounded-xl bg-slate-50 px-4 py-3">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Incidencia
                </p>

                <p className="mt-1 text-sm font-medium text-slate-800">
                  {incidencia.titulo}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {incidencia.ubicacion}
                </p>

                {incidencia.responsable && (
                  <p className="mt-2 text-xs text-slate-500">
                    Responsable:{" "}
                    <span className="font-medium text-slate-700">
                      {incidencia.responsable}
                    </span>
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Resolución
                </label>

                <textarea
                  value={resolucion}
                  onChange={(e) => {
                    setResolucion(e.target.value);
                    setErrorResolucion("");
                  }}
                  rows={5}
                  placeholder="Describe qué se realizó para solucionar la incidencia..."
                  className={`w-full resize-none rounded-xl border px-4 py-3 text-sm text-slate-700 outline-none transition ${
                    errorResolucion
                      ? "border-rose-400 focus:border-rose-500"
                      : "border-slate-200 focus:border-slate-400"
                  }`}
                />

                {errorResolucion && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">
                    {errorResolucion}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                <p className="text-xs leading-5 text-emerald-700">
                  Al confirmar, la incidencia cambiará de En proceso a Resuelta y quedará registrada en el historial.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 p-6">
              <button
                onClick={cerrarModalResolucion}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Cancelar
              </button>

              <button
                onClick={resolverIncidencia}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700"
              >
                <CheckCircle2 size={17} />
                Confirmar resolución
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function Dato({
  icon,
  etiqueta,
  valor,
}: {
  icon: React.ReactNode;
  etiqueta: string;
  valor: string;
}) {
  return (
    <div className="flex gap-3">
      <div className="mt-0.5 rounded-lg bg-slate-100 p-2 text-slate-500">
        {icon}
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          {etiqueta}
        </p>

        <p className="mt-1 text-sm font-medium text-slate-700">
          {valor}
        </p>
      </div>
    </div>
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

function PrioridadBadge({
  prioridad,
}: {
  prioridad: Prioridad;
}) {
  const estilos = {
    Alta:
      "bg-rose-50 text-rose-700",
    Media:
      "bg-amber-50 text-amber-700",
    Baja:
      "bg-slate-100 text-slate-600",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${estilos[prioridad]}`}
    >
      {prioridad}
    </span>
  );
}