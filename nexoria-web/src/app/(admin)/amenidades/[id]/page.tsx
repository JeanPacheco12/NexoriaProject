
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  MapPin,
  Users,
  Clock3,
  Wallet,
  CalendarDays,
  ShieldCheck,
  Pencil,
} from "lucide-react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"
).replace(/\/$/, "");

type EstadoAdministrativo = "Activa" | "Mantenimiento" | "Inactiva";
type EstadoActual = "Disponible" | "Ocupada" | "No disponible";

type ProximaReserva = {
  fecha: string;
  horaInicio: string;
  horaFin: string;
  residente: string;
};

type Amenidad = {
  id: number;
  nombre: string;
  descripcion: string;
  capacidad: number | null;
  ubicacion: string;
  horaInicio: string;
  horaFin: string;
  duracionMinima: number | null;
  duracionMaxima: number | null;
  anticipacionMaxima: number | null;
  costo: number | null;
  deposito: number | null;
  requiereAprobacion: boolean | null;
  estadoAdministrativo: EstadoAdministrativo;
  estadoActual: EstadoActual;
  proximaReserva: ProximaReserva | null;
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
  duracion_minima: number | null;
  duracion_maxima: number | null;
  anticipacion_maxima: number | null;
  costo_reserva: number | string | null;
  deposito: number | string | null;
  requiere_aprobacion: boolean | null;
  estado_administrativo: EstadoAdministrativo;
  estado_actual: EstadoActual;
  ocupada_hasta: string | null;
  proxima_reserva: ProximaReserva | null;
};

function convertirAmenidad(datos: AmenidadAPI): Amenidad {
  return {
    id: datos.id_amenidad,
    nombre: datos.nombre_amenidad,
    descripcion: datos.descripcion || "",
    capacidad: datos.capacidad,
    ubicacion: datos.ubicacion || "Sin ubicación",
    horaInicio: datos.hora_inicio || "--:--",
    horaFin: datos.hora_fin || "--:--",
    duracionMinima: datos.duracion_minima,
    duracionMaxima: datos.duracion_maxima,
    anticipacionMaxima: datos.anticipacion_maxima,
    costo:
      datos.costo_reserva == null
        ? null
        : Number(datos.costo_reserva),
    deposito:
      datos.deposito == null
        ? null
        : Number(datos.deposito),
    requiereAprobacion: datos.requiere_aprobacion,
    estadoAdministrativo: datos.estado_administrativo,
    estadoActual: datos.estado_actual,
    proximaReserva: datos.proxima_reserva || null,
    ocupadaHasta: datos.ocupada_hasta || undefined,
  };
}

function mostrarDuracion(valor: number | null) {
  if (valor == null) {
    return "Sin definir";
  }

  return `${valor} ${valor === 1 ? "hora" : "horas"}`;
}

function mostrarMonto(
  valor: number | null,
  mensajeSinCosto: string
) {
  if (valor == null) {
    return "Sin definir";
  }

  return valor === 0
    ? mensajeSinCosto
    : `Q${valor.toFixed(2)}`;
}

function mostrarFecha(fecha: string) {
  const partes = fecha.split("-");

  if (partes.length !== 3) {
    return fecha;
  }

  const [anio, mes, dia] = partes.map(Number);
  const fechaLocal = new Date(anio, mes - 1, dia);

  if (Number.isNaN(fechaLocal.getTime())) {
    return fecha;
  }

  return fechaLocal.toLocaleDateString("es-GT", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export default function DetalleAmenidadPage() {
  const params = useParams();

  const id = Array.isArray(params.id)
    ? params.id[0]
    : params.id;

  const [amenidad, setAmenidad] = useState<Amenidad | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function cargarAmenidad() {
      try {
        setCargando(true);
        setError("");
        setAmenidad(null);

        if (
          !id ||
          !/^\d+$/.test(id) ||
          !Number.isSafeInteger(Number(id)) ||
          Number(id) < 1
        ) {
          throw new Error("El identificador de la amenidad no es válido.");
        }

        const respuesta = await fetch(
          `${API_URL}/api/amenidades/${id}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (!respuesta.ok) {
          if (respuesta.status === 404) {
            throw new Error("Amenidad no encontrada.");
          }

          if (respuesta.status === 401) {
            throw new Error(
              "Tu sesión ha expirado. Inicia sesión nuevamente."
            );
          }

          if (respuesta.status === 403) {
            throw new Error(
              "No tienes permisos para consultar esta amenidad."
            );
          }

          throw new Error(
            "No se pudo consultar la información de la amenidad."
          );
        }

        const datos: AmenidadAPI = await respuesta.json();

        if (!datos || !datos.id_amenidad) {
          throw new Error(
            "La respuesta del servidor no es válida."
          );
        }

        setAmenidad(convertirAmenidad(datos));
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Error al consultar la amenidad."
        );
      } finally {
        if (!controller.signal.aborted) {
          setCargando(false);
        }
      }
    }

    cargarAmenidad();

    return () => controller.abort();
  }, [id]);

  if (cargando) {
    return (
      <main className="space-y-6">
        <Link
          href="/amenidades"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft size={18} />
          Volver a amenidades
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm text-slate-500">
            Cargando información de la amenidad...
          </p>
        </div>
      </main>
    );
  }

  if (!amenidad) {
    return (
      <main className="space-y-6">
        <Link
          href="/amenidades"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft size={18} />
          Volver a amenidades
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <h1 className="text-xl font-semibold text-slate-900">
            Amenidad no encontrada
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {error ||
              "La amenidad seleccionada no existe o no está disponible."}
          </p>
        </div>
      </main>
    );
  }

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

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900">
                {amenidad.nombre}
              </h1>

              <EstadoActual
                estado={amenidad.estadoActual}
                ocupadaHasta={amenidad.ocupadaHasta}
              />
            </div>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              {amenidad.descripcion}
            </p>
          </div>

          <Link
            href={`/amenidades/${amenidad.id}/editar`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium !text-white transition hover:bg-slate-800"
          >
            <Pencil size={17} />
            Editar amenidad
          </Link>
        </div>
      </div>

      {/* INFORMACIÓN GENERAL */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Información general
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Datos principales del espacio.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <Dato
            icon={<Building2 size={19} />}
            titulo="Estado administrativo"
            valor={amenidad.estadoAdministrativo}
          />

          <Dato
            icon={<MapPin size={19} />}
            titulo="Ubicación"
            valor={amenidad.ubicacion}
          />

          <Dato
            icon={<Users size={19} />}
            titulo="Capacidad"
            valor={
              amenidad.capacidad == null
                ? "Sin definir"
                : `${amenidad.capacidad} personas`
            }
          />

          <Dato
            icon={<Clock3 size={19} />}
            titulo="Horario"
            valor={`${amenidad.horaInicio} - ${amenidad.horaFin}`}
          />
        </div>
      </section>

      {/* CONFIGURACIÓN DE RESERVAS */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Configuración de reservas
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Condiciones configuradas para reservar esta amenidad.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <Dato
            icon={<CalendarDays size={19} />}
            titulo="Duración mínima"
            valor={mostrarDuracion(amenidad.duracionMinima)}
          />

          <Dato
            icon={<CalendarDays size={19} />}
            titulo="Duración máxima"
            valor={mostrarDuracion(amenidad.duracionMaxima)}
          />

          <Dato
            icon={<CalendarDays size={19} />}
            titulo="Anticipación máxima"
            valor={
              amenidad.anticipacionMaxima == null
                ? "Sin definir"
                : `${amenidad.anticipacionMaxima} días`
            }
          />

          <Dato
            icon={<ShieldCheck size={19} />}
            titulo="Requiere aprobación"
            valor={
              amenidad.requiereAprobacion == null
                ? "Sin definir"
                : amenidad.requiereAprobacion
                ? "Sí"
                : "No"
            }
          />
        </div>
      </section>

      {/* INFORMACIÓN FINANCIERA */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Información financiera
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Cargos asociados al uso de esta amenidad.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Dato
            icon={<Wallet size={19} />}
            titulo="Costo de reserva"
            valor={mostrarMonto(amenidad.costo, "Sin costo")}
          />

          <Dato
            icon={<Wallet size={19} />}
            titulo="Depósito"
            valor={mostrarMonto(
              amenidad.deposito,
              "No requiere depósito"
            )}
          />
        </div>
      </section>

      {/* PRÓXIMA RESERVA */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Próxima reserva
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Próximo uso programado de esta amenidad.
          </p>
        </div>

        {amenidad.proximaReserva ? (
          <div className="flex flex-col gap-4 rounded-xl bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium text-slate-900">
                {mostrarFecha(amenidad.proximaReserva.fecha)}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                {amenidad.proximaReserva.horaInicio} -{" "}
                {amenidad.proximaReserva.horaFin}
              </p>
            </div>

            <div className="sm:text-right">
              <p className="text-sm text-slate-500">
                Reservado por
              </p>

              <p className="mt-1 font-medium text-slate-900">
                {amenidad.proximaReserva.residente}
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-slate-50 p-5">
            <p className="text-sm text-slate-500">
              No hay reservaciones próximas para esta amenidad.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

function Dato({
  icon,
  titulo,
  valor,
}: {
  icon: React.ReactNode;
  titulo: string;
  valor: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
        {icon}
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          {titulo}
        </p>

        <p className="mt-1 text-sm font-medium text-slate-800">
          {valor}
        </p>
      </div>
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
    <div className="flex items-center gap-2">
      <span
        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${estilos[estado]}`}
      >
        {estado}
      </span>

      {estado === "Ocupada" && ocupadaHasta && (
        <span className="text-xs text-slate-500">
          hasta {ocupadaHasta}
        </span>
      )}
    </div>
  );
}
