
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Search,
  CalendarDays,
  Clock3,
  Users,
  MapPin,
  CheckCircle2,
  XCircle,
  Hourglass,
  ClipboardList,
  MoreVertical,
  RefreshCw,
} from "lucide-react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"
).replace(/\/$/, "");

type EstadoReserva =
  | "PENDIENTE"
  | "CONFIRMADA"
  | "RECHAZADA"
  | "CANCELADA";

type Reserva = {
  id_reserva: number;
  id_amenidad: number;
  id_residente: number;
  estado_reserva: EstadoReserva;
  fecha: string;
  hora_inicio: string;
  hora_fin: string;
  fecha_inicio: string;
  fecha_fin: string;
  nombre_amenidad: string;
  ubicacion: string | null;
  nombre_residente: string;
  correo_residente: string | null;
  requiere_aprobacion: boolean;
};

type AccionReserva = "CONFIRMADA" | "RECHAZADA";

type Confirmacion = {
  reserva: Reserva;
  accion: AccionReserva;
};

const filtros: Array<{
  valor: string;
  etiqueta: string;
}> = [
  { valor: "TODAS", etiqueta: "Todas las reservaciones" },
  { valor: "PENDIENTE", etiqueta: "Pendientes" },
  { valor: "CONFIRMADA", etiqueta: "Confirmadas" },
  { valor: "RECHAZADA", etiqueta: "Rechazadas" },
  { valor: "CANCELADA", etiqueta: "Canceladas" },
];

function formatearFecha(fecha: string) {
  const partes = fecha.split("-").map(Number);

  if (
    partes.length !== 3 ||
    partes.some((numero) => !Number.isFinite(numero))
  ) {
    return fecha;
  }

  const [anio, mes, dia] = partes;

  const fechaLocal = new Date(anio, mes - 1, dia);

  if (
    fechaLocal.getFullYear() !== anio ||
    fechaLocal.getMonth() !== mes - 1 ||
    fechaLocal.getDate() !== dia
  ) {
    return fecha;
  }

  return fechaLocal.toLocaleDateString("es-GT", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export default function ReservacionesPage() {
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("TODAS");
  const [menuAbierto, setMenuAbierto] = useState<number | null>(null);

  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const [confirmacion, setConfirmacion] =
    useState<Confirmacion | null>(null);

  const cargarReservas = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setCargando(true);
        setError("");

        const respuesta = await fetch(
          `${API_URL}/api/reservas`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
            signal,
          }
        );

        if (!respuesta.ok) {
          if (respuesta.status === 401) {
            throw new Error(
              "Tu sesión ha expirado. Inicia sesión nuevamente."
            );
          }

          if (respuesta.status === 403) {
            throw new Error(
              "No tienes permisos para consultar reservaciones."
            );
          }

          throw new Error(
            "No se pudieron consultar las reservaciones."
          );
        }

        const datos: Reserva[] = await respuesta.json();

        if (!Array.isArray(datos)) {
          throw new Error(
            "La respuesta del servidor no es válida."
          );
        }

        if (!signal?.aborted) {
          setReservas(datos);
        }
      } catch (err) {
        if (signal?.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Ocurrió un error al consultar las reservaciones."
        );
      } finally {
        if (!signal?.aborted) {
          setCargando(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();

    cargarReservas(controller.signal);

    return () => controller.abort();
  }, [cargarReservas]);

  const total = reservas.length;

  const pendientes = reservas.filter(
    (reserva) => reserva.estado_reserva === "PENDIENTE"
  ).length;

  const confirmadas = reservas.filter(
    (reserva) => reserva.estado_reserva === "CONFIRMADA"
  ).length;

  const rechazadas = reservas.filter(
    (reserva) => reserva.estado_reserva === "RECHAZADA"
  ).length;

  const reservasFiltradas = reservas.filter((reserva) => {
    const texto = busqueda.trim().toLowerCase();

    const coincideBusqueda =
      reserva.nombre_residente.toLowerCase().includes(texto) ||
      reserva.nombre_amenidad.toLowerCase().includes(texto) ||
      String(reserva.id_reserva).includes(texto);

    const coincideEstado =
      filtroEstado === "TODAS" ||
      reserva.estado_reserva === filtroEstado;

    return coincideBusqueda && coincideEstado;
  });

  const abrirConfirmacion = (
    reserva: Reserva,
    accion: AccionReserva
  ) => {
    setMenuAbierto(null);
    setMensaje("");
    setError("");

    setConfirmacion({
      reserva,
      accion,
    });
  };

  const procesarSolicitud = async () => {
    if (!confirmacion || procesando) return;

    const { reserva, accion } = confirmacion;

    try {
      setProcesando(true);
      setError("");
      setMensaje("");

      const respuesta = await fetch(
        `${API_URL}/api/reservas/${reserva.id_reserva}/estado`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            estado_reserva: accion,
          }),
        }
      );

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          resultado.error ||
            "No se pudo procesar la reservación."
        );
      }

      setConfirmacion(null);

      setMensaje(
        accion === "CONFIRMADA"
          ? "Reservación aprobada correctamente."
          : "Reservación rechazada correctamente."
      );

      // Actualizar el registro local tras la respuesta
      // exitosa del backend.
      setReservas((prev) =>
        prev.map((item) =>
          item.id_reserva === reserva.id_reserva
            ? {
                ...item,
                estado_reserva: accion,
              }
            : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al procesar la reservación."
      );

      // Ante un conflicto u otro error del backend,
      // mantener abierta la confirmación para informar
      // al administrador.
    } finally {
      setProcesando(false);
    }
  };

  return (
    <main className="space-y-6">
      {/* ENCABEZADO */}
      <div>
        <Link
          href="/amenidades"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft size={18} />
          Volver a amenidades
        </Link>

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Reservaciones
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Consulta y administra las solicitudes de reserva
              realizadas por los residentes.
            </p>
          </div>

          <button
            type="button"
            disabled={cargando || procesando}
            onClick={() => {
              setMensaje("");
              cargarReservas();
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={17} />
            Actualizar
          </button>
        </div>
      </div>

      {/* MENSAJES */}
      {mensaje && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          {mensaje}
        </div>
      )}

      {error && !confirmacion && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {/* RESUMEN */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ResumenCard
          titulo="Total de reservaciones"
          valor={total}
          icon={<ClipboardList size={20} />}
        />

        <ResumenCard
          titulo="Pendientes"
          valor={pendientes}
          icon={<Hourglass size={20} />}
        />

        <ResumenCard
          titulo="Confirmadas"
          valor={confirmadas}
          icon={<CheckCircle2 size={20} />}
        />

        <ResumenCard
          titulo="Rechazadas"
          valor={rechazadas}
          icon={<XCircle size={20} />}
        />
      </section>

      {/* BÚSQUEDA Y FILTROS */}
      <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Buscar residente o amenidad..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-slate-400"
          />
        </div>

        <select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none"
        >
          {filtros.map((filtro) => (
            <option
              key={filtro.valor}
              value={filtro.valor}
            >
              {filtro.etiqueta}
            </option>
          ))}
        </select>
      </section>

      {/* LISTADO */}
      {cargando ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Cargando reservaciones...
        </div>
      ) : reservasFiltradas.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm text-slate-500">
            {error
              ? "No se pudo mostrar el listado de reservaciones."
              : reservas.length === 0
              ? "Todavía no hay reservaciones registradas."
              : "No se encontraron reservaciones con los filtros seleccionados."}
          </p>
        </div>
      ) : (
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {reservasFiltradas.map((reserva) => (
            <article
              key={reserva.id_reserva}
              className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-400">
                    Reservación #{reserva.id_reserva}
                  </p>

                  <h2 className="mt-1 text-lg font-semibold text-slate-900">
                    {reserva.nombre_amenidad}
                  </h2>
                </div>

                {reserva.estado_reserva === "PENDIENTE" && (
                  <div className="relative">
                    <button
                      type="button"
                      aria-label="Opciones de reservación"
                      onClick={() =>
                        setMenuAbierto(
                          menuAbierto === reserva.id_reserva
                            ? null
                            : reserva.id_reserva
                        )
                      }
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                    >
                      <MoreVertical size={18} />
                    </button>

                    {menuAbierto === reserva.id_reserva && (
                      <div className="absolute right-0 top-10 z-20 w-44 rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                        <button
                          type="button"
                          onClick={() =>
                            abrirConfirmacion(reserva, "CONFIRMADA")
                          }
                          className="block w-full px-4 py-2 text-left text-sm text-emerald-700 hover:bg-slate-50"
                        >
                          Aprobar solicitud
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            abrirConfirmacion(reserva, "RECHAZADA")
                          }
                          className="block w-full px-4 py-2 text-left text-sm text-rose-700 hover:bg-slate-50"
                        >
                          Rechazar solicitud
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-4">
                <EstadoReserva estado={reserva.estado_reserva} />
              </div>

              <div className="mt-5 space-y-3 text-sm text-slate-600">
                <InfoRow
                  icon={<Users size={17} />}
                  texto={reserva.nombre_residente}
                />

                <InfoRow
                  icon={<CalendarDays size={17} />}
                  texto={formatearFecha(reserva.fecha)}
                />

                <InfoRow
                  icon={<Clock3 size={17} />}
                  texto={`${reserva.hora_inicio} - ${reserva.hora_fin}`}
                />

                <InfoRow
                  icon={<MapPin size={17} />}
                  texto={reserva.ubicacion || "Sin ubicación"}
                />
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-xs text-slate-500">
                  {reserva.requiere_aprobacion
                    ? "Requiere aprobación administrativa"
                    : "No requiere aprobación administrativa"}
                </p>
              </div>

              {reserva.estado_reserva === "PENDIENTE" && (
                <div className="mt-5 flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      abrirConfirmacion(reserva, "CONFIRMADA")
                    }
                    className="flex-1 rounded-xl bg-slate-900 px-3 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                  >
                    Aprobar
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      abrirConfirmacion(reserva, "RECHAZADA")
                    }
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    Rechazar
                  </button>
                </div>
              )}
            </article>
          ))}
        </section>
      )}

      {/* CONFIRMACIÓN */}
      {confirmacion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-confirmacion"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2
              id="titulo-confirmacion"
              className="text-lg font-semibold text-slate-900"
            >
              {confirmacion.accion === "CONFIRMADA"
                ? "Aprobar reservación"
                : "Rechazar reservación"}
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              {confirmacion.accion === "CONFIRMADA"
                ? "¿Deseas aprobar esta solicitud de reservación?"
                : "¿Deseas rechazar esta solicitud de reservación?"}
            </p>

            <div className="mt-5 space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
              <p className="font-semibold text-slate-900">
                {confirmacion.reserva.nombre_amenidad}
              </p>

              <p className="text-slate-600">
                Residente: {confirmacion.reserva.nombre_residente}
              </p>

              <p className="text-slate-600">
                Fecha: {formatearFecha(confirmacion.reserva.fecha)}
              </p>

              <p className="text-slate-600">
                Horario: {confirmacion.reserva.hora_inicio} -{" "}
                {confirmacion.reserva.hora_fin}
              </p>
            </div>

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700"
              >
                {error}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={procesando}
                onClick={() => {
                  setConfirmacion(null);
                  setError("");
                }}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                disabled={procesando}
                onClick={procesarSolicitud}
                className={`rounded-xl px-4 py-2.5 text-sm font-medium text-white transition disabled:opacity-50 ${
                  confirmacion.accion === "CONFIRMADA"
                    ? "bg-slate-900 hover:bg-slate-800"
                    : "bg-rose-600 hover:bg-rose-700"
                }`}
              >
                {procesando
                  ? "Procesando..."
                  : confirmacion.accion === "CONFIRMADA"
                  ? "Confirmar aprobación"
                  : "Confirmar rechazo"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function ResumenCard({
  titulo,
  valor,
  icon,
}: {
  titulo: string;
  valor: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500">{titulo}</p>
        <span className="text-slate-400">{icon}</span>
      </div>

      <p className="mt-2 text-2xl font-bold text-slate-900">
        {valor}
      </p>
    </div>
  );
}

function InfoRow({
  icon,
  texto,
}: {
  icon: React.ReactNode;
  texto: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-slate-400">{icon}</span>
      <span>{texto}</span>
    </div>
  );
}

function EstadoReserva({
  estado,
}: {
  estado: EstadoReserva;
}) {
  const estilos: Record<EstadoReserva, string> = {
    PENDIENTE: "bg-amber-50 text-amber-700",
    CONFIRMADA: "bg-emerald-50 text-emerald-700",
    RECHAZADA: "bg-rose-50 text-rose-700",
    CANCELADA: "bg-slate-100 text-slate-600",
  };

  const etiquetas: Record<EstadoReserva, string> = {
    PENDIENTE: "Pendiente",
    CONFIRMADA: "Confirmada",
    RECHAZADA: "Rechazada",
    CANCELADA: "Cancelada",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${estilos[estado]}`}
    >
      {etiquetas[estado]}
    </span>
  );
}
