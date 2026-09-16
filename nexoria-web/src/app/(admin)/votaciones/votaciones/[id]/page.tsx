"use client";

import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  CalendarDays,
  Clock3,
  Edit3,
  Link2,
  Users,
  Vote,
} from "lucide-react";

const voting = {
  id: 1,
  title: "Aprobación de pintura de áreas comunes",
  description:
    "Se somete a votación la propuesta para realizar trabajos de pintura y mantenimiento en las áreas comunes del residencial.",
  status: "Activa",
  assembly: "Asamblea General Ordinaria 2026",
  startDate: "18 septiembre 2026",
  startTime: "08:00",
  endDate: "20 septiembre 2026",
  endTime: "20:00",
  totalProperties: 60,
  participants: 42,
  options: [
    {
      id: 1,
      text: "A favor",
    },
    {
      id: 2,
      text: "En contra",
    },
    {
      id: 3,
      text: "Abstención",
    },
  ],
};

export default function VotingDetailPage() {
  const participation = Math.round(
    (voting.participants / voting.totalProperties) * 100
  );

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Encabezado */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <Link
              href="/votaciones"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
            >
              <ArrowLeft size={18} />
            </Link>

            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold text-slate-900">
                  {voting.title}
                </h1>

                <VotingStatusBadge status={voting.status} />
              </div>

              <p className="max-w-3xl text-sm leading-6 text-slate-500">
                {voting.description}
              </p>
            </div>
          </div>

          <div className="flex gap-3 sm:shrink-0">
            <Link
              href={`/votaciones/votaciones/${voting.id}/editar`}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Edit3 size={17} />
              Editar
            </Link>

            <Link
              href={`/votaciones/votaciones/${voting.id}/resultados`}
              className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium !text-white transition hover:bg-slate-800"
            >
              <BarChart3 size={17} />
              Ver resultados
            </Link>
          </div>
        </div>

        {/* Información */}
        <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <InfoCard
            icon={<CalendarDays size={20} />}
            label="Fecha de inicio"
            value={voting.startDate}
          />

          <InfoCard
            icon={<Clock3 size={20} />}
            label="Hora de inicio"
            value={voting.startTime}
          />

          <InfoCard
            icon={<CalendarDays size={20} />}
            label="Fecha de cierre"
            value={voting.endDate}
          />

          <InfoCard
            icon={<Clock3 size={20} />}
            label="Hora de cierre"
            value={voting.endTime}
          />
        </section>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Columna izquierda */}
          <div className="space-y-6 lg:col-span-2">
            {/* Opciones */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-6">
                <h2 className="font-semibold text-slate-900">
                  Opciones de voto
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Opciones disponibles para esta votación.
                </p>
              </div>

              <div className="space-y-3">
                {voting.options.map((option, index) => (
                  <div
                    key={option.id}
                    className="flex items-center gap-4 rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-semibold text-slate-600">
                      {index + 1}
                    </div>

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
                      <Vote size={18} />
                    </div>

                    <p className="font-medium text-slate-800">
                      {option.text}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Participación */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-6">
                <h2 className="font-semibold text-slate-900">
                  Participación
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Resumen de propiedades que han participado en
                  la votación.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <ParticipationCard
                  label="Convocadas"
                  value={voting.totalProperties}
                />

                <ParticipationCard
                  label="Participaron"
                  value={voting.participants}
                />

                <ParticipationCard
                  label="Participación"
                  value={`${participation}%`}
                />
              </div>

              <div className="mt-6">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-slate-500">
                    Progreso de participación
                  </span>

                  <span className="font-medium text-slate-700">
                    {participation}%
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-slate-900 transition-all"
                    style={{
                      width: `${participation}%`,
                    }}
                  />
                </div>
              </div>
            </section>
          </div>

          {/* Columna derecha */}
          <div className="space-y-6">
            {/* Asamblea */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <Link2 size={20} />
              </div>

              <h2 className="font-semibold text-slate-900">
                Asamblea asociada
              </h2>

              {voting.assembly ? (
                <>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {voting.assembly}
                  </p>

                  <Link
                    href="/votaciones/asambleas/1"
                    className="mt-4 inline-flex text-sm font-medium text-slate-900 hover:underline"
                  >
                    Ver asamblea
                  </Link>
                </>
              ) : (
                <p className="mt-2 text-sm text-slate-500">
                  Esta votación no está asociada a una asamblea.
                </p>
              )}
            </section>

            {/* Estado */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <Users size={20} />
              </div>

              <h2 className="font-semibold text-slate-900">
                Estado de la votación
              </h2>

              <div className="mt-4">
                <VotingStatusBadge status={voting.status} />
              </div>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                {voting.status === "Activa"
                  ? "La votación se encuentra abierta y puede recibir votos."
                  : voting.status === "Programada"
                  ? "La votación todavía no ha iniciado."
                  : voting.status === "Finalizada"
                  ? "La votación ha terminado y ya no puede recibir votos."
                  : "La votación no se encuentra disponible."}
              </p>
            </section>
          </div>
        </div>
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
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
        {icon}
      </div>

      <p className="text-sm text-slate-500">{label}</p>

      <p className="mt-1 font-semibold text-slate-900">
        {value}
      </p>
    </div>
  );
}

function ParticipationCard({
  label,
  value,
}: {
  label: string;
  value: number | string;
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-sm text-slate-500">{label}</p>

      <p className="mt-1 text-xl font-semibold text-slate-900">
        {value}
      </p>
    </div>
  );
}

function VotingStatusBadge({
  status,
}: {
  status: string;
}) {
  const styles: Record<string, string> = {
    Activa: "bg-emerald-50 text-emerald-700",
    Programada: "bg-blue-50 text-blue-700",
    Finalizada: "bg-slate-100 text-slate-600",
    Borrador: "bg-amber-50 text-amber-700",
    Cancelada: "bg-red-50 text-red-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        styles[status] ??
        "bg-slate-100 text-slate-600"
      }`}
    >
      {status}
    </span>
  );
}