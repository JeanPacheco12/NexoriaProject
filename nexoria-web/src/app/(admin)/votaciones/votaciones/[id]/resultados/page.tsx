"use client";

import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Users,
  Vote,
} from "lucide-react";

const votingResults = {
  id: 1,
  title: "Aprobación de pintura de áreas comunes",
  status: "Activa",
  totalProperties: 60,
  participants: 42,
  options: [
    {
      id: 1,
      text: "A favor",
      votes: 28,
    },
    {
      id: 2,
      text: "En contra",
      votes: 10,
    },
    {
      id: 3,
      text: "Abstención",
      votes: 4,
    },
  ],
};

export default function VotingResultsPage() {
  const participation = Math.round(
    (votingResults.participants /
      votingResults.totalProperties) *
      100
  );

  const pending =
    votingResults.totalProperties -
    votingResults.participants;

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Encabezado */}
        <div className="flex items-start gap-4">
          <Link
            href={`/votaciones/votaciones/${votingResults.id}`}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
          >
            <ArrowLeft size={18} />
          </Link>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold text-slate-900">
                Resultados de votación
              </h1>

              <VotingStatusBadge
                status={votingResults.status}
              />
            </div>

            <p className="mt-1 text-sm text-slate-500">
              {votingResults.title}
            </p>
          </div>
        </div>

        {/* Resumen */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard
            icon={<Users size={20} />}
            label="Convocadas"
            value={votingResults.totalProperties}
          />

          <SummaryCard
            icon={<CheckCircle2 size={20} />}
            label="Participaron"
            value={votingResults.participants}
          />

          <SummaryCard
            icon={<Users size={20} />}
            label="Pendientes"
            value={pending}
          />

          <SummaryCard
            icon={<BarChart3 size={20} />}
            label="Participación"
            value={`${participation}%`}
          />
        </section>

        {/* Participación */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h2 className="font-semibold text-slate-900">
              Participación general
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Porcentaje de propiedades que han emitido su voto.
            </p>
          </div>

          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm text-slate-500">
              {votingResults.participants} de{" "}
              {votingResults.totalProperties} propiedades
            </span>

            <span className="text-sm font-semibold text-slate-900">
              {participation}%
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-slate-900 transition-all"
              style={{
                width: `${participation}%`,
              }}
            />
          </div>
        </section>

        {/* Resultados */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <Vote size={19} />
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">
                  Distribución de votos
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Resultados registrados por cada opción.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-5">
            {votingResults.options.map((option) => {
              const percentage =
                votingResults.participants > 0
                  ? Math.round(
                      (option.votes /
                        votingResults.participants) *
                        100
                    )
                  : 0;

              return (
                <div
                  key={option.id}
                  className="rounded-xl border border-slate-200 p-5"
                >
                  <div className="mb-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-slate-900">
                        {option.text}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {option.votes}{" "}
                        {option.votes === 1
                          ? "voto"
                          : "votos"}
                      </p>
                    </div>

                    <span className="text-lg font-semibold text-slate-900">
                      {percentage}%
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-slate-900 transition-all"
                      style={{
                        width: `${percentage}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

      </div>
    </main>
  );
}

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
        {icon}
      </div>

      <p className="text-sm text-slate-500">
        {label}
      </p>

      <p className="mt-1 text-2xl font-semibold text-slate-900">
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