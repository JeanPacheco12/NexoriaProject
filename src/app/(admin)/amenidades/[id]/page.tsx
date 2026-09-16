"use client";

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

type Amenidad = {
  id: number;
  nombre: string;
  descripcion: string;
  capacidad: number;
  ubicacion: string;
  horaInicio: string;
  horaFin: string;
  duracionMinima: number;
  duracionMaxima: number;
  anticipacionMaxima: number;
  costo: number;
  deposito: number;
  requiereAprobacion: boolean;
  estadoAdministrativo: "Activa" | "Mantenimiento" | "Inactiva";
  estadoActual: "Disponible" | "Ocupada" | "No disponible";
  proximaReserva?: {
    fecha: string;
    horaInicio: string;
    horaFin: string;
    residente: string;
  };
  ocupadaHasta?: string;
};

const amenidades: Amenidad[] = [
  {
    id: 1,
    nombre: "Salón Social",
    descripcion:
      "Espacio para reuniones, convivios, cumpleaños y eventos de los residentes.",
    capacidad: 50,
    ubicacion: "Casa Club",
    horaInicio: "08:00",
    horaFin: "22:00",
    duracionMinima: 1,
    duracionMaxima: 4,
    anticipacionMaxima: 30,
    costo: 250,
    deposito: 500,
    requiereAprobacion: true,
    estadoAdministrativo: "Activa",
    estadoActual: "Disponible",
    proximaReserva: {
      fecha: "Hoy",
      horaInicio: "15:00",
      horaFin: "17:00",
      residente: "Casa B-08",
    },
  },
  {
    id: 2,
    nombre: "Cancha Deportiva",
    descripcion:
      "Área deportiva destinada a actividades recreativas y deportivas.",
    capacidad: 20,
    ubicacion: "Área deportiva",
    horaInicio: "06:00",
    horaFin: "21:00",
    duracionMinima: 1,
    duracionMaxima: 2,
    anticipacionMaxima: 15,
    costo: 50,
    deposito: 0,
    requiereAprobacion: false,
    estadoAdministrativo: "Activa",
    estadoActual: "Ocupada",
    ocupadaHasta: "13:00",
    proximaReserva: {
      fecha: "Hoy",
      horaInicio: "16:00",
      horaFin: "17:00",
      residente: "Casa A-15",
    },
  },
  {
    id: 3,
    nombre: "Churrasquera",
    descripcion:
      "Área equipada para churrascos y reuniones familiares.",
    capacidad: 15,
    ubicacion: "Jardín central",
    horaInicio: "10:00",
    horaFin: "22:00",
    duracionMinima: 2,
    duracionMaxima: 5,
    anticipacionMaxima: 30,
    costo: 100,
    deposito: 300,
    requiereAprobacion: true,
    estadoAdministrativo: "Mantenimiento",
    estadoActual: "No disponible",
  },
];

export default function DetalleAmenidadPage() {
  const params = useParams();

  const id = Number(params.id);

  const amenidad = amenidades.find((item) => item.id === id);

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
            La amenidad seleccionada no existe o no está disponible.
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
            valor={`${amenidad.capacidad} personas`}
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
            valor={`${amenidad.duracionMinima} ${
              amenidad.duracionMinima === 1 ? "hora" : "horas"
            }`}
          />

          <Dato
            icon={<CalendarDays size={19} />}
            titulo="Duración máxima"
            valor={`${amenidad.duracionMaxima} horas`}
          />

          <Dato
            icon={<CalendarDays size={19} />}
            titulo="Anticipación máxima"
            valor={`${amenidad.anticipacionMaxima} días`}
          />

          <Dato
            icon={<ShieldCheck size={19} />}
            titulo="Requiere aprobación"
            valor={amenidad.requiereAprobacion ? "Sí" : "No"}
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
            valor={
              amenidad.costo === 0
                ? "Sin costo"
                : `Q${amenidad.costo.toFixed(2)}`
            }
          />

          <Dato
            icon={<Wallet size={19} />}
            titulo="Depósito"
            valor={
              amenidad.deposito === 0
                ? "No requiere depósito"
                : `Q${amenidad.deposito.toFixed(2)}`
            }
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
                {amenidad.proximaReserva.fecha}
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
  estado: Amenidad["estadoActual"];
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