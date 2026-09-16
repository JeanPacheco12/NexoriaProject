"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Home,
  QrCode,
  UserRound,
} from "lucide-react";

export default function VisitorEntryPage() {
  const [visitor, setVisitor] = useState<null | {
    name: string;
    resident: string;
    property: string;
    date: string;
    schedule: string;
  }>(null);

  function handleScan() {
    setVisitor({
      name: "José Pérez",
      resident: "Ana López",
      property: "Casa B-08",
      date: "03/09/2026",
      schedule: "6:00 PM - 10:00 PM",
    });
  }

  function handleEntry() {
    alert(`Entrada registrada para ${visitor?.name}`);
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center gap-4">
          <Link
            href="/accesos"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
          >
            <ArrowLeft size={18} />
          </Link>

          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Entrada de visitante
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Escanea el código QR generado por el residente.
            </p>
          </div>
        </div>

        {!visitor ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
              <QrCode size={38} />
            </div>

            <h2 className="mt-5 text-lg font-semibold text-slate-900">
              Escanear código QR
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              El código permitirá validar si el visitante fue autorizado y a
              qué vivienda se dirige.
            </p>

            <button
              onClick={handleScan}
              className="mt-6 rounded-xl bg-slate-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              Simular escaneo
            </button>
          </section>
        ) : (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 bg-emerald-50 px-6 py-4">
              <div className="flex items-center gap-3 text-emerald-700">
                <CheckCircle2 size={22} />

                <div>
                  <p className="font-semibold">
                    Visita autorizada
                  </p>

                  <p className="text-sm text-emerald-600">
                    El código QR es válido.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                  <UserRound size={22} />
                </div>

                <div>
                  <p className="text-sm text-slate-500">
                    Visitante
                  </p>

                  <h2 className="text-lg font-semibold text-slate-900">
                    {visitor.name}
                  </h2>
                </div>
              </div>

              <div className="grid gap-4 border-t border-slate-100 pt-5 md:grid-cols-2">
                <InfoItem
                  icon={<UserRound size={18} />}
                  label="Visita a"
                  value={visitor.resident}
                />

                <InfoItem
                  icon={<Home size={18} />}
                  label="Vivienda"
                  value={visitor.property}
                />

                <InfoItem
                  icon={<CalendarDays size={18} />}
                  label="Fecha autorizada"
                  value={visitor.date}
                />

                <InfoItem
                  icon={<Clock3 size={18} />}
                  label="Horario"
                  value={visitor.schedule}
                />
              </div>

              <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  onClick={() => setVisitor(null)}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Escanear otro QR
                </button>

                <button
                  onClick={handleEntry}
                  className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                  Registrar entrada
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3">
      <div className="mt-0.5 text-slate-400">
        {icon}
      </div>

      <div>
        <p className="text-sm text-slate-500">
          {label}
        </p>

        <p className="mt-0.5 font-medium text-slate-800">
          {value}
        </p>
      </div>
    </div>
  );
}