"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  AlertTriangle,
  Clock3,
  Wrench,
  CheckCircle2,
  MoreVertical,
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

type PosicionMenu = {
  top: number;
  right: number;
};

const incidenciasIniciales: Incidencia[] = [
  {
    id: 1,
    titulo: "Fuga de agua en área común",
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
    categoria: "Convivencia",
    ubicacion: "Salón social",
    prioridad: "Baja",
    estado: "Resuelta",
    fechaReporte: "10/09/2026",
    horaReporte: "21:30",
    reportadoPor: "Administración",
    responsable: "Administración",
  },
];

export default function IncidenciasPage() {
  const [incidencias, setIncidencias] =
    useState(incidenciasIniciales);

  const [busqueda, setBusqueda] =
    useState("");

  const [filtroEstado, setFiltroEstado] =
    useState("Todos");

  const [filtroPrioridad, setFiltroPrioridad] =
    useState("Todas");

  const [menuAbierto, setMenuAbierto] =
    useState<number | null>(null);

  const [posicionMenu, setPosicionMenu] =
    useState<PosicionMenu | null>(null);

  const [
    incidenciaAtencion,
    setIncidenciaAtencion,
  ] = useState<Incidencia | null>(null);

  const [
    mostrarModalAtencion,
    setMostrarModalAtencion,
  ] = useState(false);

  const [
    incidenciaResolucion,
    setIncidenciaResolucion,
  ] = useState<Incidencia | null>(null);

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

  const incidenciasFiltradas =
    incidencias.filter((incidencia) => {
      const texto =
        busqueda.toLowerCase();

      const coincideBusqueda =
        incidencia.titulo
          .toLowerCase()
          .includes(texto) ||
        incidencia.categoria
          .toLowerCase()
          .includes(texto) ||
        incidencia.ubicacion
          .toLowerCase()
          .includes(texto) ||
        incidencia.reportadoPor
          .toLowerCase()
          .includes(texto) ||
        incidencia.responsable
          ?.toLowerCase()
          .includes(texto);

      const coincideEstado =
        filtroEstado === "Todos" ||
        incidencia.estado === filtroEstado;

      const coincidePrioridad =
        filtroPrioridad === "Todas" ||
        incidencia.prioridad === filtroPrioridad;

      return (
        coincideBusqueda &&
        coincideEstado &&
        coincidePrioridad
      );
    });

  const pendientes =
    incidencias.filter(
      (incidencia) =>
        incidencia.estado === "Pendiente"
    ).length;

  const enProceso =
    incidencias.filter(
      (incidencia) =>
        incidencia.estado === "En proceso"
    ).length;

  const resueltas =
    incidencias.filter(
      (incidencia) =>
        incidencia.estado === "Resuelta"
    ).length;

  const total = incidencias.length;

  const incidenciaSeleccionada =
    incidencias.find(
      (incidencia) =>
        incidencia.id === menuAbierto
    );

  const abrirMenu = (
    incidenciaId: number,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (menuAbierto === incidenciaId) {
      cerrarMenu();
      return;
    }

    const rect =
      event.currentTarget.getBoundingClientRect();

    const incidencia =
      incidencias.find(
        (item) =>
          item.id === incidenciaId
      );

    const altoMenu =
      incidencia?.estado === "Resuelta"
        ? 52
        : 132;

    let top = rect.bottom + 6;

    if (
      top + altoMenu >
      window.innerHeight - 16
    ) {
      top =
        rect.top -
        altoMenu -
        6;
    }

    setPosicionMenu({
      top,
      right:
        window.innerWidth -
        rect.right,
    });

    setMenuAbierto(incidenciaId);
  };

  const cerrarMenu = () => {
    setMenuAbierto(null);
    setPosicionMenu(null);
  };

  const abrirModalAtencion = (
    incidencia: Incidencia
  ) => {
    cerrarMenu();

    setIncidenciaAtencion(incidencia);
    setResponsable(
      incidencia.responsable || ""
    );

    setErrorResponsable("");
    setMostrarModalAtencion(true);
  };

  const cerrarModalAtencion = () => {
    setMostrarModalAtencion(false);
    setIncidenciaAtencion(null);
    setResponsable("");
    setErrorResponsable("");
  };

  const confirmarAtencion = () => {
    if (!incidenciaAtencion) return;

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

    setIncidencias((prev) =>
      prev.map((incidencia) =>
        incidencia.id ===
        incidenciaAtencion.id
          ? {
              ...incidencia,
              estado: "En proceso",
              responsable:
                responsable.trim(),
              fechaInicio: fecha,
              horaInicio: hora,
            }
          : incidencia
      )
    );

    console.log("Atención iniciada:", {
      incidenciaId:
        incidenciaAtencion.id,
      responsable:
        responsable.trim(),
      fechaInicio: fecha,
      horaInicio: hora,
    });

    // Más adelante:
    // PATCH /incidencias/:id/iniciar

    cerrarModalAtencion();
  };

  const abrirModalResolucion = (
    incidencia: Incidencia
  ) => {
    cerrarMenu();

    setIncidenciaResolucion(incidencia);

    setResolucion("");
    setErrorResolucion("");

    setMostrarModalResolucion(true);
  };

  const cerrarModalResolucion = () => {
    setMostrarModalResolucion(false);
    setIncidenciaResolucion(null);
    setResolucion("");
    setErrorResolucion("");
  };

  const confirmarResolucion = () => {
    if (!incidenciaResolucion) return;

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

    setIncidencias((prev) =>
      prev.map((incidencia) =>
        incidencia.id ===
        incidenciaResolucion.id
          ? {
              ...incidencia,
              estado: "Resuelta",
              fechaResolucion: fecha,
              horaResolucion: hora,
              resolucion:
                resolucion.trim(),
            }
          : incidencia
      )
    );

    console.log(
      "Incidencia resuelta:",
      {
        incidenciaId:
          incidenciaResolucion.id,
        resolucion:
          resolucion.trim(),
        fechaResolucion: fecha,
        horaResolucion: hora,
      }
    );

    // Más adelante:
    // PATCH /incidencias/:id/resolver

    cerrarModalResolucion();
  };

  return (
    <main className="space-y-6">
      {/* ENCABEZADO */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Incidencias
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Registra y da seguimiento a incidencias y trabajos de mantenimiento.
          </p>
        </div>

        <Link
          href="/incidencias/nueva"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium !text-white transition hover:bg-slate-800"
        >
          <Plus size={18} />
          Nueva incidencia
        </Link>
      </div>

      {/* RESUMEN */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ResumenCard
          icon={<AlertTriangle size={20} />}
          titulo="Pendientes"
          valor={pendientes}
        />

        <ResumenCard
          icon={<Wrench size={20} />}
          titulo="En proceso"
          valor={enProceso}
        />

        <ResumenCard
          icon={<CheckCircle2 size={20} />}
          titulo="Resueltas"
          valor={resueltas}
        />

        <ResumenCard
          icon={<Clock3 size={20} />}
          titulo="Total registradas"
          valor={total}
        />
      </section>

      {/* FILTROS */}
      <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={busqueda}
            onChange={(e) =>
              setBusqueda(e.target.value)
            }
            placeholder="Buscar por incidencia, categoría, ubicación o responsable..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-slate-400"
          />
        </div>

        <select
          value={filtroEstado}
          onChange={(e) =>
            setFiltroEstado(
              e.target.value
            )
          }
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-400"
        >
          <option value="Todos">
            Todos los estados
          </option>

          <option value="Pendiente">
            Pendiente
          </option>

          <option value="En proceso">
            En proceso
          </option>

          <option value="Resuelta">
            Resuelta
          </option>
        </select>

        <select
          value={filtroPrioridad}
          onChange={(e) =>
            setFiltroPrioridad(
              e.target.value
            )
          }
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-400"
        >
          <option value="Todas">
            Todas las prioridades
          </option>

          <option value="Alta">
            Alta
          </option>

          <option value="Media">
            Media
          </option>

          <option value="Baja">
            Baja
          </option>
        </select>
      </section>

      {/* TABLA */}
      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Incidencia
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Categoría
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Ubicación
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Prioridad
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Estado
                </th>

                <th className="w-16 px-5 py-3" />
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {incidenciasFiltradas.map(
                (incidencia) => (
                  <tr
                    key={incidencia.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-slate-900">
                        {incidencia.titulo}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {incidencia.fechaReporte} ·{" "}
                        {incidencia.horaReporte}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {incidencia.categoria}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {incidencia.ubicacion}
                    </td>

                    <td className="px-5 py-4">
                      <PrioridadBadge
                        prioridad={
                          incidencia.prioridad
                        }
                      />
                    </td>

                    <td className="px-5 py-4">
                      <EstadoBadge
                        estado={
                          incidencia.estado
                        }
                      />
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={(event) =>
                          abrirMenu(
                            incidencia.id,
                            event
                          )
                        }
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
                      >
                        <MoreVertical
                          size={18}
                        />
                      </button>
                    </td>
                  </tr>
                )
              )}

              {incidenciasFiltradas.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center"
                  >
                    <AlertTriangle
                      size={32}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-3 text-sm font-medium text-slate-700">
                      No se encontraron incidencias
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Intenta cambiar la búsqueda o los filtros.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* MENÚ DE TRES PUNTOS */}
      {menuAbierto &&
        posicionMenu &&
        incidenciaSeleccionada && (
          <>
            <button
              onClick={cerrarMenu}
              className="fixed inset-0 z-40 cursor-default"
              aria-label="Cerrar menú"
            />

            <div
              className="fixed z-50 w-[220px] rounded-xl border border-slate-200 bg-white py-1 shadow-xl"
              style={{
                top: posicionMenu.top,
                right: posicionMenu.right,
              }}
            >
              <Link
                href={`/incidencias/${incidenciaSeleccionada.id}`}
                onClick={cerrarMenu}
                className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                Ver detalle
              </Link>

              {incidenciaSeleccionada.estado !==
                "Resuelta" && (
                <>
                  <Link
                    href={`/incidencias/${incidenciaSeleccionada.id}/editar`}
                    onClick={cerrarMenu}
                    className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    Editar información
                  </Link>

                  <div className="my-1 border-t border-slate-100" />

                  {incidenciaSeleccionada.estado ===
                    "Pendiente" && (
                    <button
                      onClick={() =>
                        abrirModalAtencion(
                          incidenciaSeleccionada
                        )
                      }
                      className="block w-full px-4 py-2 text-left text-sm font-medium text-blue-700 hover:bg-blue-50"
                    >
                      Iniciar atención
                    </button>
                  )}

                  {incidenciaSeleccionada.estado ===
                    "En proceso" && (
                    <button
                      onClick={() =>
                        abrirModalResolucion(
                          incidenciaSeleccionada
                        )
                      }
                      className="block w-full px-4 py-2 text-left text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                    >
                      Marcar como resuelta
                    </button>
                  )}
                </>
              )}
            </div>
          </>
        )}

      {/* MODAL INICIAR ATENCIÓN */}
      {mostrarModalAtencion &&
        incidenciaAtencion && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
              <div className="flex items-start justify-between border-b border-slate-100 p-6">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Iniciar atención
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Asigna quién atenderá la incidencia.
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
                    {incidenciaAtencion.titulo}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {incidenciaAtencion.ubicacion}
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
                      setResponsable(
                        e.target.value
                      );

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
                    La incidencia cambiará de Pendiente a En proceso.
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
                  onClick={confirmarAtencion}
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
      {mostrarModalResolucion &&
        incidenciaResolucion && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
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
                    {incidenciaResolucion.titulo}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {incidenciaResolucion.ubicacion}
                  </p>

                  {incidenciaResolucion.responsable && (
                    <p className="mt-2 text-xs text-slate-500">
                      Responsable:{" "}
                      <span className="font-medium text-slate-700">
                        {incidenciaResolucion.responsable}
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
                      setResolucion(
                        e.target.value
                      );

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
                  <p className="text-xs text-emerald-700">
                    La incidencia cambiará de En proceso a Resuelta y quedará en el historial.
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
                  onClick={confirmarResolucion}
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

function ResumenCard({
  icon,
  titulo,
  valor,
}: {
  icon: React.ReactNode;
  titulo: string;
  valor: number;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">
            {titulo}
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {valor}
          </p>
        </div>

        <div className="rounded-xl bg-slate-100 p-3 text-slate-500">
          {icon}
        </div>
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