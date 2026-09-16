"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Edit3,
  MapPin,
  Play,
  Plus,
  Square,
  UserCheck,
  Users,
  Vote,
} from "lucide-react";

const assembly = {
  id: 1,
  title: "Asamblea General Ordinaria 2026",
  description:
    "Asamblea general para presentar resultados administrativos y financieros, así como discutir proyectos y decisiones de la comunidad.",
  type: "Ordinaria",
  status: "Programada",
  date: "25 septiembre 2026",
  time: "19:00",
  location: "Salón social",
  totalProperties: 60,
  attendees: 38,
  agenda: [
    {
      id: 1,
      title: "Presentación del informe financiero",
    },
    {
      id: 2,
      title: "Reparación y mantenimiento de áreas comunes",
    },
    {
      id: 3,
      title: "Propuesta para instalación de cámaras adicionales",
    },
    {
      id: 4,
      title: "Otros asuntos",
    },
  ],
  votings: [
    {
      id: 1,
      title: "Instalación de cámaras adicionales",
      status: "Activa",
      participants: 32,
      totalProperties: 60,
    },
    {
      id: 2,
      title: "Aprobación de presupuesto para áreas comunes",
      status: "Finalizada",
      participants: 48,
      totalProperties: 60,
    },
  ],
};

export default function AssemblyDetailPage() {
  const [status, setStatus] = useState(assembly.status);

  const quorum = Math.round(
    (assembly.attendees / assembly.totalProperties) * 100
  );

  function handleStartAssembly() {
    const confirmed = window.confirm(
      "¿Deseas iniciar esta asamblea? A partir de este momento podrás registrar la asistencia."
    );

    if (!confirmed) return;

    setStatus("En curso");
  }

  function handleFinishAssembly() {
    const confirmed = window.confirm(
      "¿Deseas finalizar esta asamblea? La asistencia quedará cerrada y la asamblea pasará a modo de consulta."
    );

    if (!confirmed) return;

    setStatus("Finalizada");
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Encabezado */}
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <Link
              href="/votaciones"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
            >
              <ArrowLeft size={18} />
            </Link>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold text-slate-900">
                  {assembly.title}
                </h1>

                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                  {assembly.type}
                </span>

                <AssemblyStatusBadge status={status} />
              </div>

              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
                {assembly.description}
              </p>
            </div>
          </div>

          {/* Acciones según estado */}
          <div className="flex flex-wrap items-center gap-3">
            {status === "Programada" && (
              <>
                <Link
                  href={`/votaciones/asambleas/${assembly.id}/editar`}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <Edit3 size={17} />
                  Editar asamblea
                </Link>

                <button
                  type="button"
                  onClick={handleStartAssembly}
                  className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                  <Play size={17} />
                  Iniciar asamblea
                </button>
              </>
            )}

            {status === "En curso" && (
              <button
                type="button"
                onClick={handleFinishAssembly}
                className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                <Square size={16} />
                Finalizar asamblea
              </button>
            )}
          </div>
        </div>

        {/* Datos principales */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InfoCard
            icon={<CalendarDays size={21} />}
            label="Fecha"
            value={assembly.date}
          />

          <InfoCard
            icon={<Clock3 size={21} />}
            label="Hora"
            value={assembly.time}
          />

          <InfoCard
            icon={<MapPin size={21} />}
            label="Lugar"
            value={assembly.location}
          />
        </section>

        {/* Agenda */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h2 className="font-semibold text-slate-900">
              Agenda
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Temas programados para tratar durante la asamblea.
            </p>
          </div>

          <div className="space-y-3">
            {assembly.agenda.map((item, index) => (
              <div
                key={item.id}
                className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-semibold text-slate-600 shadow-sm">
                  {index + 1}
                </div>

                <p className="text-sm font-medium text-slate-700">
                  {item.title}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Asistencia y quórum */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">
                Asistencia y quórum
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Control de propiedades representadas durante la
                asamblea.
              </p>
            </div>

            {/* Acción de asistencia según estado */}
            <div>
              {status === "Programada" && (
                <div className="flex items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-400">
                  <UserCheck size={17} />
                  Asistencia disponible al iniciar
                </div>
              )}

              {status === "En curso" && (
                <Link
                  href={`/votaciones/asambleas/${assembly.id}/asistencia`}
                  className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium !text-white transition hover:bg-slate-800"
                >
                  <UserCheck size={17} />
                  Registrar asistencia
                </Link>
              )}

              {status === "Finalizada" && (
                <Link
                  href={`/votaciones/asambleas/${assembly.id}/asistencia`}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <UserCheck size={17} />
                  Ver asistencia
                </Link>
              )}
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-slate-500">
                <Users size={18} />

                <span className="text-sm">
                  Propiedades convocadas
                </span>
              </div>

              <p className="mt-2 text-2xl font-semibold text-slate-900">
                {assembly.totalProperties}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-slate-500">
                <UserCheck size={18} />

                <span className="text-sm">
                  Representadas
                </span>
              </div>

              <p className="mt-2 text-2xl font-semibold text-slate-900">
                {assembly.attendees}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-slate-500">
                <CheckCircle2 size={18} />

                <span className="text-sm">
                  Participación
                </span>
              </div>

              <p className="mt-2 text-2xl font-semibold text-slate-900">
                {quorum}%
              </p>
            </div>
          </div>

          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-slate-500">
                Propiedades representadas
              </span>

              <span className="font-medium text-slate-700">
                {assembly.attendees} de{" "}
                {assembly.totalProperties}
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-slate-700"
                style={{
                  width: `${quorum}%`,
                }}
              />
            </div>
          </div>
        </section>

        {/* Votaciones */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">
                Votaciones asociadas
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Decisiones sometidas a votación dentro de esta
                asamblea.
              </p>
            </div>

            {/* Solo permitir crear mientras no esté finalizada */}
            {status !== "Finalizada" && (
              <Link
                href={`/votaciones/nueva-votacion?asamblea=${assembly.id}`}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <Plus size={17} />
                Crear votación
              </Link>
            )}
          </div>

          <div className="mt-6 space-y-3">
            {assembly.votings.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 px-6 py-10 text-center">
                <Vote
                  size={30}
                  className="mx-auto mb-3 text-slate-300"
                />

                <p className="font-medium text-slate-700">
                  No hay votaciones
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Esta asamblea todavía no tiene votaciones
                  asociadas.
                </p>
              </div>
            ) : (
              assembly.votings.map((voting) => {
                const participation = Math.round(
                  (voting.participants /
                    voting.totalProperties) *
                    100
                );

                return (
                  <div
                    key={voting.id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                          <Vote size={19} />
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-semibold text-slate-900">
                              {voting.title}
                            </h3>

                            <VotingStatusBadge
                              status={voting.status}
                            />
                          </div>

                          <p className="mt-1 text-sm text-slate-500">
                            {voting.participants} de{" "}
                            {voting.totalProperties} propiedades
                            participaron · {participation}%
                          </p>
                        </div>
                      </div>

                      <Link
                        href={`/votaciones/votaciones/${voting.id}`}
                        className="text-sm font-medium text-slate-700 hover:text-slate-900"
                      >
                        Ver detalle
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function InfoCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          {icon}
        </div>

        <div>
          <p className="text-sm text-slate-500">
            {label}
          </p>

          <p className="mt-1 font-semibold text-slate-900">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

function AssemblyStatusBadge({
  status,
}: {
  status: string;
}) {
  const styles: Record<string, string> = {
    Programada: "bg-blue-50 text-blue-700",
    "En curso": "bg-emerald-50 text-emerald-700",
    Finalizada: "bg-slate-100 text-slate-600",
    Cancelada: "bg-red-50 text-red-700",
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

function VotingStatusBadge({
  status,
}: {
  status: string;
}) {
  const styles: Record<string, string> = {
    Activa: "bg-emerald-50 text-emerald-700",
    Finalizada: "bg-slate-100 text-slate-600",
    Programada: "bg-blue-50 text-blue-700",
    Cancelada: "bg-red-50 text-red-700",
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