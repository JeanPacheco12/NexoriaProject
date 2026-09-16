"use client";

import { useState } from "react";
import {
  Search,
  Plus,
  Users,
  Clock3,
  Wallet,
  MoreVertical,
  MapPin,
} from "lucide-react";
import Link from "next/link";

type Amenidad = {
  id: number;
  nombre: string;
  descripcion: string;
  capacidad: number;
  ubicacion: string;
  horaInicio: string;
  horaFin: string;
  costo: number;
  estadoAdministrativo: "Activa" | "Mantenimiento" | "Inactiva";
  estadoActual: "Disponible" | "Ocupada" | "No disponible";
  proximaReserva?: string;
  ocupadaHasta?: string;
};

const amenidadesIniciales: Amenidad[] = [
  {
    id: 1,
    nombre: "Salón Social",
    descripcion: "Espacio para reuniones, convivios y eventos.",
    capacidad: 50,
    ubicacion: "Casa Club",
    horaInicio: "08:00",
    horaFin: "22:00",
    costo: 250,
    estadoAdministrativo: "Activa",
    estadoActual: "Disponible",
    proximaReserva: "Hoy · 15:00",
  },
  {
    id: 2,
    nombre: "Cancha Deportiva",
    descripcion: "Área deportiva para actividades recreativas.",
    capacidad: 20,
    ubicacion: "Área deportiva",
    horaInicio: "06:00",
    horaFin: "21:00",
    costo: 50,
    estadoAdministrativo: "Activa",
    estadoActual: "Ocupada",
    ocupadaHasta: "13:00",
  },
  {
    id: 3,
    nombre: "Churrasquera",
    descripcion: "Área equipada para reuniones y churrascos.",
    capacidad: 15,
    ubicacion: "Jardín central",
    horaInicio: "10:00",
    horaFin: "22:00",
    costo: 100,
    estadoAdministrativo: "Mantenimiento",
    estadoActual: "No disponible",
  },
];

export default function AmenidadesPage() {
  const [amenidades, setAmenidades] =
    useState(amenidadesIniciales);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [menuAbierto, setMenuAbierto] = useState<number | null>(null);
  const [amenidadSeleccionada, setAmenidadSeleccionada] =
    useState<Amenidad | null>(null);

  const [mostrarModalEstado, setMostrarModalEstado] =
    useState(false);

  const amenidadesFiltradas = amenidades.filter((amenidad) => {
    const coincideBusqueda =
      amenidad.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      amenidad.ubicacion.toLowerCase().includes(busqueda.toLowerCase());

    const coincideEstado =
      filtroEstado === "Todos" ||
      amenidad.estadoAdministrativo === filtroEstado;

    return coincideBusqueda && coincideEstado;
  });

  const cambiarEstado = (
    nuevoEstado: Amenidad["estadoAdministrativo"]
  ) => {
    if (!amenidadSeleccionada) return;

    setAmenidades((prev) =>
      prev.map((amenidad) =>
        amenidad.id === amenidadSeleccionada.id
          ? {
              ...amenidad,
              estadoAdministrativo: nuevoEstado,
              estadoActual:
                nuevoEstado === "Activa"
                  ? "Disponible"
                  : "No disponible",
            }
          : amenidad
      )
    );

    setMostrarModalEstado(false);
    setAmenidadSeleccionada(null);
    setMenuAbierto(null);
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
          <h1 className="text-2xl font-bold text-slate-900">Amenidades</h1>
          <p className="mt-1 text-sm text-slate-500">
            Administra los espacios comunes disponibles para los residentes.
          </p>
        </div>

        <Link
          href="/amenidades/nueva"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium !text-white transition hover:bg-slate-800"
        >
          <Plus size={18} />
          Nueva amenidad
        </Link>
      </div>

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
                  onClick={() =>
                    setMenuAbierto(
                      menuAbierto === amenidad.id ? null : amenidad.id
                    )
                  }
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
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
                      onClick={() => {
                        setAmenidadSeleccionada(amenidad);
                        setMostrarModalEstado(true);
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
          onClick={() => cambiarEstado("Activa")}
          className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-left transition hover:bg-slate-50"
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
          onClick={() => cambiarEstado("Mantenimiento")}
          className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-left transition hover:bg-slate-50"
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
          onClick={() => cambiarEstado("Inactiva")}
          className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-left transition hover:bg-slate-50"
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
          onClick={() => {
            setMostrarModalEstado(false);
            setAmenidadSeleccionada(null);
          }}
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Cancelar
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
      <p className="mt-2 text-2xl font-bold text-slate-900">{valor}</p>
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
  estado: Amenidad["estadoActual"];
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