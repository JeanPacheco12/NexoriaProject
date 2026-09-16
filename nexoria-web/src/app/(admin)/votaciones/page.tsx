"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  MoreVertical,
  Plus,
  Users,
  Vote,
} from "lucide-react";

const assemblies = [
  {
    id: 1,
    title: "Asamblea General Ordinaria 2026",
    date: "25 septiembre 2026",
    time: "19:00",
    location: "Salón social",
    type: "Ordinaria",
    status: "Programada",
    hasActivity: false,
  },
  {
    id: 2,
    title: "Asamblea Extraordinaria",
    date: "12 agosto 2026",
    time: "18:30",
    location: "Salón social",
    type: "Extraordinaria",
    status: "Finalizada",
    hasActivity: true,
  },
];

const votings = [
  {
    id: 1,
    title: "Aprobación de pintura de áreas comunes",
    description:
      "Decisión sobre la propuesta para renovar la pintura de las áreas comunes.",
    endDate: "20 septiembre 2026",
    endTime: "20:00",
    participants: 42,
    totalProperties: 60,
    status: "Activa",
  },
  {
    id: 2,
    title: "Instalación de cámaras adicionales",
    description:
      "Consulta para aprobar la instalación de nuevas cámaras de seguridad.",
    endDate: "10 septiembre 2026",
    endTime: "18:00",
    participants: 51,
    totalProperties: 60,
    status: "Finalizada",
  },
];

type Tab = "asambleas" | "votaciones";

export default function VotingAssembliesPage() {
  const [activeTab, setActiveTab] = useState<Tab>("asambleas");
  const [openMenu, setOpenMenu] = useState<number | null>(null);

  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setOpenMenu(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  function toggleMenu(id: number) {
    setOpenMenu((current) => (current === id ? null : id));
  }

  function handleAssemblyAction(
    assembly: (typeof assemblies)[number]
  ) {
    if (!assembly.hasActivity) {
      const confirmed = window.confirm(
        `¿Deseas eliminar la asamblea "${assembly.title}"?\n\nEsta acción no se puede deshacer.`
      );

      if (!confirmed) return;

      console.log("Eliminar asamblea:", assembly.id);

      alert("Asamblea eliminada correctamente");
    } else {
      const confirmed = window.confirm(
        `La asamblea "${assembly.title}" ya tiene actividad registrada y no puede eliminarse.\n\n¿Deseas cancelarla?`
      );

      if (!confirmed) return;

      console.log("Cancelar asamblea:", assembly.id);

      alert("Asamblea cancelada correctamente");
    }

    setOpenMenu(null);
  }

  function handleVotingAction(
    voting: (typeof votings)[number]
  ) {
    if (voting.participants === 0) {
      const confirmed = window.confirm(
        `¿Deseas eliminar la votación "${voting.title}"?\n\nEsta acción no se puede deshacer.`
      );

      if (!confirmed) return;

      console.log("Eliminar votación:", voting.id);

      alert("Votación eliminada correctamente");
    } else {
      const confirmed = window.confirm(
        `Esta votación ya tiene ${voting.participants} participaciones registradas y no puede eliminarse.\n\n¿Deseas cancelarla?`
      );

      if (!confirmed) return;

      console.log("Cancelar votación:", voting.id);

      alert("Votación cancelada correctamente");
    }

    setOpenMenu(null);
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Encabezado */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Votaciones y Asambleas
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Gestiona reuniones, consultas y decisiones de la comunidad.
            </p>
          </div>

          <Link
            href={
              activeTab === "asambleas"
                ? "/votaciones/nueva-asamblea"
                : "/votaciones/nueva-votacion"
            }
            className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium !text-white transition hover:bg-slate-800"
          >
            <Plus size={18} />

            {activeTab === "asambleas"
              ? "Nueva asamblea"
              : "Nueva votación"}
          </Link>
        </div>

        {/* Resumen */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard
            title="Asambleas próximas"
            value="2"
            icon={<CalendarDays size={21} />}
          />

          <SummaryCard
            title="Votaciones activas"
            value="1"
            icon={<Vote size={21} />}
          />

          <SummaryCard
            title="Participación promedio"
            value="68%"
            icon={<Users size={21} />}
          />

          <SummaryCard
            title="Asambleas realizadas"
            value="8"
            icon={<CheckCircle2 size={21} />}
          />
        </section>

        {/* Pestañas */}
        <section className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
          <div className="flex gap-2">
            <button
              onClick={() => {
                setActiveTab("asambleas");
                setOpenMenu(null);
              }}
              className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                activeTab === "asambleas"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              Asambleas
            </button>

            <button
              onClick={() => {
                setActiveTab("votaciones");
                setOpenMenu(null);
              }}
              className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                activeTab === "votaciones"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              Votaciones
            </button>
          </div>
        </section>

        {/* Contenido */}
        {activeTab === "asambleas" ? (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">
                Asambleas
              </h2>

              <span className="text-sm text-slate-500">
                {assemblies.length} registradas
              </span>
            </div>

            {assemblies.map((assembly) => (
              <div
                key={assembly.id}
                className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                      <CalendarDays size={22} />
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-slate-900">
                          {assembly.title}
                        </h3>

                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                          {assembly.type}
                        </span>

                        <StatusBadge status={assembly.status} />
                      </div>

                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                        <div className="flex items-center gap-2">
                          <CalendarDays
                            size={16}
                            className="text-slate-400"
                          />
                          <span>{assembly.date}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Clock3
                            size={16}
                            className="text-slate-400"
                          />
                          <span>{assembly.time}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <MapPin
                            size={16}
                            className="text-slate-400"
                          />
                          <span>{assembly.location}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div
                    className="relative self-end md:self-auto"
                    ref={
                      openMenu === assembly.id
                        ? menuRef
                        : undefined
                    }
                  >
                    <button
                      onClick={() => toggleMenu(assembly.id)}
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100"
                    >
                      <MoreVertical size={20} />
                    </button>

                    {openMenu === assembly.id && (
                      <div className="absolute right-0 top-11 z-20 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                        <Link
                          href={`/votaciones/asambleas/${assembly.id}`}
                          className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                        >
                          Ver detalle
                        </Link>

                        {assembly.status === "Programada" && (
                          <Link
                            href={`/votaciones/asambleas/${assembly.id}/editar`}
                            className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                          >
                            Editar
                          </Link>
                        )}

                        {assembly.status !== "Finalizada" && (
                          <button
                            type="button"
                            onClick={() =>
                              handleAssemblyAction(assembly)
                            }
                            className="block w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"
                          >
                            {assembly.hasActivity
                              ? "Cancelar asamblea"
                              : "Eliminar asamblea"}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </section>
        ) : (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">
                Votaciones
              </h2>

              <span className="text-sm text-slate-500">
                {votings.length} registradas
              </span>
            </div>

            {votings.map((voting) => {
              const participation = Math.round(
                (voting.participants /
                  voting.totalProperties) *
                  100
              );

              const menuId = 1000 + voting.id;

              return (
                <div
                  key={voting.id}
                  className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex flex-1 items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                        <Vote size={22} />
                      </div>

                      <div className="w-full">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-slate-900">
                            {voting.title}
                          </h3>

                          <StatusBadge status={voting.status} />
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                          {voting.description}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                          <div className="flex items-center gap-2">
                            <CalendarDays
                              size={16}
                              className="text-slate-400"
                            />

                            <span>
                              Cierre: {voting.endDate}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <Clock3
                              size={16}
                              className="text-slate-400"
                            />

                            <span>{voting.endTime}</span>
                          </div>
                        </div>

                        <div className="mt-4 max-w-xl">
                          <div className="mb-2 flex items-center justify-between text-sm">
                            <span className="text-slate-500">
                              Participación
                            </span>

                            <span className="font-medium text-slate-700">
                              {voting.participants} de{" "}
                              {voting.totalProperties} propiedades
                              · {participation}%
                            </span>
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-slate-700"
                              style={{
                                width: `${participation}%`,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div
                      className="relative self-end md:self-auto"
                      ref={
                        openMenu === menuId
                          ? menuRef
                          : undefined
                      }
                    >
                      <button
                        onClick={() => toggleMenu(menuId)}
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100"
                      >
                        <MoreVertical size={20} />
                      </button>

                      {openMenu === menuId && (
                        <div className="absolute right-0 top-11 z-20 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                          <Link
                            href={`/votaciones/votaciones/${voting.id}`}
                            className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                          >
                            Ver detalle
                          </Link>

                          <Link
                            href={`/votaciones/votaciones/${voting.id}/resultados`}
                            className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                          >
                            Ver resultados
                          </Link>

                          {voting.status !== "Finalizada" &&
                            voting.participants === 0 && (
                              <Link
                                href={`/votaciones/votaciones/${voting.id}/editar`}
                                className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                              >
                                Editar
                              </Link>
                            )}

                          {voting.status !== "Finalizada" && (
                            <button
                              type="button"
                              onClick={() =>
                                handleVotingAction(voting)
                              }
                              className="block w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"
                            >
                              {voting.participants === 0
                                ? "Eliminar votación"
                                : "Cancelar votación"}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}

function SummaryCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          {icon}
        </div>

        <BarChart3
          size={18}
          className="text-slate-300"
        />
      </div>

      <p className="mt-4 text-sm text-slate-500">
        {title}
      </p>

      <p className="mt-1 text-2xl font-semibold text-slate-900">
        {value}
      </p>
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const styles: Record<string, string> = {
    Programada: "bg-blue-50 text-blue-700",
    Activa: "bg-emerald-50 text-emerald-700",
    Finalizada: "bg-slate-100 text-slate-600",
    Cancelada: "bg-red-50 text-red-700",
    "En curso": "bg-amber-50 text-amber-700",
  };

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
        styles[status] ??
        "bg-slate-100 text-slate-600"
      }`}
    >
      {status}
    </span>
  );
}