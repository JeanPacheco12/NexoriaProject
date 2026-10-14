
"use client";

import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Users,
  Clock3,
  Wallet,
  MoreVertical,
  MapPin,
  CalendarDays,
} from "lucide-react";
import Link from "next/link";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"
).replace(/\/$/, "");

type EstadoAdministrativo = "Activa" | "Mantenimiento" | "Inactiva";
type EstadoActual = "Disponible" | "Ocupada" | "No disponible";

type Amenidad = {
  id: number;
  nombre: string;
  descripcion: string;
  capacidad: number;
  ubicacion: string;
  horaInicio: string;
  horaFin: string;
  costo: number;
  estadoAdministrativo: EstadoAdministrativo;
  estadoActual: EstadoActual;
  proximaReserva?: string;
  ocupadaHasta?: string;
};

type AmenidadAPI = {
  id_amenidad: number;
  id_condominio: number;
  nombre_amenidad: string;
  descripcion: string | null;
  capacidad: number | null;
  ubicacion: string | null;
  hora_inicio: string | null;
  hora_fin: string | null;
  costo_reserva: number | string | null;
  estado_administrativo: EstadoAdministrativo;
  estado_actual: EstadoActual;
  proxima_reserva: string | null;
  ocupada_hasta: string | null;
};



function convertirAmenidad(datos: AmenidadAPI): Amenidad {
  return {
    id: datos.id_amenidad,
    nombre: datos.nombre_amenidad,
    descripcion: datos.descripcion || "",
    capacidad: Number(datos.capacidad) || 0,
    ubicacion: datos.ubicacion || "Sin ubicación",
    horaInicio: datos.hora_inicio || "--:--",
    horaFin: datos.hora_fin || "--:--",
    costo: Number(datos.costo_reserva) || 0,
    estadoAdministrativo: datos.estado_administrativo,
    estadoActual: datos.estado_actual,
    proximaReserva: datos.proxima_reserva || undefined,
    ocupadaHasta: datos.ocupada_hasta || undefined,
  };
}


export default function AmenidadesPage() {
  const [amenidades, setAmenidades] = useState<Amenidad[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [menuAbierto, setMenuAbierto] = useState<number | null>(null);
  const [amenidadSeleccionada, setAmenidadSeleccionada] =
    useState<Amenidad | null>(null);

  const [mostrarModalEstado, setMostrarModalEstado] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardandoEstado, setGuardandoEstado] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function cargarAmenidades() {
      try {
        setCargando(true);
        setError("");

        const respuesta = await fetch(`${API_URL}/api/amenidades`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });

        if (!respuesta.ok) {
          throw new Error(
            respuesta.status === 401
              ? "Tu sesión ha expirado. Inicia sesión nuevamente."
              : "No se pudieron cargar las amenidades."
          );
        }

        const datos: AmenidadAPI[] = await respuesta.json();

        if (!Array.isArray(datos)) {
          throw new Error("La respuesta del servidor no es válida.");
        }

        setAmenidades(datos.map(convertirAmenidad));
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Error al consultar las amenidades."
        );
      } finally {
        if (!controller.signal.aborted) {
          setCargando(false);
        }
      }
    }

    cargarAmenidades();

    return () => controller.abort();
  }, []);

  const amenidadesFiltradas = amenidades.filter((amenidad) => {
    const coincideBusqueda =
      amenidad.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      amenidad.ubicacion.toLowerCase().includes(busqueda.toLowerCase());

    const coincideEstado =
      filtroEstado === "Todos" ||
      amenidad.estadoAdministrativo === filtroEstado;

    return coincideBusqueda && coincideEstado;
  });

  const cambiarEstado = async (
    nuevoEstado: Amenidad["estadoAdministrativo"]
  ) => {
    if (!amenidadSeleccionada || guardandoEstado) return;

    try {
      setGuardandoEstado(true);
      setError("");

      const respuesta = await fetch(
        `${API_URL}/api/amenidades/${amenidadSeleccionada.id}/estado`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            estado_administrativo: nuevoEstado,
          }),
        }
      );

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          resultado.error || "No se pudo actualizar el estado."
        );
      }

      // Consultar nuevamente el backend para obtener
      // la disponibilidad y las reservas actualizadas.
      const respuestaListado = await fetch(
        `${API_URL}/api/amenidades`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!respuestaListado.ok) {
        throw new Error(
          "El estado se guardó, pero no se pudo actualizar el listado."
        );
      }

      const datos: AmenidadAPI[] = await respuestaListado.json();

      if (!Array.isArray(datos)) {
        throw new Error("La respuesta del servidor no es válida.");
      }

      setAmenidades(datos.map(convertirAmenidad));

      setMostrarModalEstado(false);
      setAmenidadSeleccionada(null);
      setMenuAbierto(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Error al cambiar el estado de la amenidad."
      );
    } finally {
      setGuardandoEstado(false);
    }
  };

  const total = amenidades.length;

  const disponibles = amenidades.filter(
    (a) => a.estadoActual === "Disponible"
  ).length;

  const ocupadas = amenidades.filter(
    (a) => a.estadoActual === "Ocupada"
  ).length;

  const noDisponibles = amenidades.filter(
    (a) => a.estadoActual === "No disponible"
  ).length;

  return (
    <main className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Amenidades
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Administra los espacios comunes disponibles para los residentes.
          </p>
        </div>

        
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/amenidades/reservaciones"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <CalendarDays size={18} />
            Ver reservaciones
          </Link>

          <Link
            href="/amenidades/nueva"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium !text-white transition hover:bg-slate-800"
          >
            <Plus size={18} />
            Nueva amenidad
          </Link>
        </div>

      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ResumenCard titulo="Total" valor={total} />
        <ResumenCard titulo="Disponibles" valor={disponibles} />
        <ResumenCard titulo="Ocupadas ahora" valor={ocupadas} />
        <ResumenCard titulo="No disponibles" valor={noDisponibles} />
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Buscar amenidad..."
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
          <option value="Todos">Todos los estados</option>
          <option value="Activa">Activas</option>
          <option value="Mantenimiento">Mantenimiento</option>
          <option value="Inactiva">Inactivas</option>
        </select>
      </section>

      {cargando ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Cargando amenidades...
        </div>
      ) : amenidadesFiltradas.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          {error
            ? "No se pudo mostrar el listado de amenidades."
            : amenidades.length === 0
            ? "Todavía no hay amenidades registradas."
            : "No se encontraron amenidades con los filtros seleccionados."}
        </div>
      ) : (
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {amenidadesFiltradas.map((amenidad) => (
            <article
              key={amenidad.id}
              className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {amenidad.nombre}
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    {amenidad.descripcion}
                  </p>
                </div>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setMenuAbierto(
                        menuAbierto === amenidad.id
                          ? null
                          : amenidad.id
                      )
                    }
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                    aria-label="Opciones de amenidad"
                  >
                    <MoreVertical size={18} />
                  </button>

                  {menuAbierto === amenidad.id && (
                    <div className="absolute right-0 top-10 z-20 w-44 rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                      <Link
                        href={`/amenidades/${amenidad.id}`}
                        className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        Ver detalle
                      </Link>

                      <Link
                        href={`/amenidades/${amenidad.id}/editar`}
                        className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        Editar amenidad
                      </Link>

                      <button
                        type="button"
                        onClick={() => {
                          setAmenidadSeleccionada(amenidad);
                          setMostrarModalEstado(true);
                          setMenuAbierto(null);
                        }}
                        className="block w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                      >
                        Cambiar estado
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 space-y-3 text-sm text-slate-600">
                <InfoRow
                  icon={<Users size={17} />}
                  texto={`${amenidad.capacidad} personas`}
                />

                <InfoRow
                  icon={<MapPin size={17} />}
                  texto={amenidad.ubicacion}
                />

                <InfoRow
                  icon={<Clock3 size={17} />}
                  texto={`${amenidad.horaInicio} - ${amenidad.horaFin}`}
                />

                <InfoRow
                  icon={<Wallet size={17} />}
                  texto={`Q${amenidad.costo.toFixed(2)}`}
                />
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <EstadoActual
                  estado={amenidad.estadoActual}
                  ocupadaHasta={amenidad.ocupadaHasta}
                />

                {amenidad.proximaReserva && (
                  <p className="mt-2 text-xs text-slate-500">
                    Próxima reserva: {amenidad.proximaReserva}
                  </p>
                )}
              </div>

              <Link
                href={`/amenidades/${amenidad.id}`}
                className="mt-5 inline-flex text-sm font-medium text-slate-900 hover:underline"
              >
                Ver detalle
              </Link>
            </article>
          ))}
        </section>
      )}

      {mostrarModalEstado && amenidadSeleccionada && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Cambiar estado
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Selecciona el estado administrativo de{" "}
                <span className="font-medium text-slate-700">
                  {amenidadSeleccionada.nombre}
                </span>
                .
              </p>
            </div>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                disabled={guardandoEstado}
                onClick={() => cambiarEstado("Activa")}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-left transition hover:bg-slate-50 disabled:opacity-50"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    Activa
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    La amenidad puede recibir reservaciones.
                  </p>
                </div>

                {amenidadSeleccionada.estadoAdministrativo ===
                  "Activa" && (
                  <span className="text-xs font-medium text-emerald-600">
                    Actual
                  </span>
                )}
              </button>

              <button
                type="button"
                disabled={guardandoEstado}
                onClick={() => cambiarEstado("Mantenimiento")}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-left transition hover:bg-slate-50 disabled:opacity-50"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    Mantenimiento
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Temporalmente no permite nuevas reservaciones.
                  </p>
                </div>

                {amenidadSeleccionada.estadoAdministrativo ===
                  "Mantenimiento" && (
                  <span className="text-xs font-medium text-amber-600">
                    Actual
                  </span>
                )}
              </button>

              <button
                type="button"
                disabled={guardandoEstado}
                onClick={() => cambiarEstado("Inactiva")}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-left transition hover:bg-slate-50 disabled:opacity-50"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    Inactiva
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    La amenidad queda fuera de uso.
                  </p>
                </div>

                {amenidadSeleccionada.estadoAdministrativo ===
                  "Inactiva" && (
                  <span className="text-xs font-medium text-rose-600">
                    Actual
                  </span>
                )}
              </button>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                disabled={guardandoEstado}
                onClick={() => {
                  setMostrarModalEstado(false);
                  setAmenidadSeleccionada(null);
                }}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                {guardandoEstado ? "Guardando..." : "Cancelar"}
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
}: {
  titulo: string;
  valor: number;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <p className="text-sm text-slate-500">{titulo}</p>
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

function EstadoActual({
  estado,
  ocupadaHasta,
}: {
  estado: EstadoActual;
  ocupadaHasta?: string;
}) {
  const estilos = {
    Disponible: "bg-emerald-50 text-emerald-700",
    Ocupada: "bg-amber-50 text-amber-700",
    "No disponible": "bg-rose-50 text-rose-700",
  };

  return (
    <div className="flex items-center justify-between gap-3">
      <span
        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${estilos[estado]}`}
      >
        {estado}
      </span>

      {estado === "Ocupada" && ocupadaHasta && (
        <span className="text-xs text-slate-500">
          Hasta las {ocupadaHasta}
        </span>
      )}
    </div>
  );
}
