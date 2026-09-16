import Link from "next/link";
import { ArrowRight, Wallet } from "lucide-react";

export default function FinancialStatus() {
  return (
    <section className="nexoria-card flex h-full flex-col">
      <div className="border-b border-slate-200 px-6 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Estado financiero
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Resumen de agosto 2026
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Wallet size={20} />
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-sm text-slate-500">
              Recaudado
            </p>

            <p className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">
              Q 85,420
            </p>
          </div>

          <p className="text-sm text-slate-500">
            Meta: Q 92,850
          </p>
        </div>

        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">
              Recaudación mensual
            </span>

            <span className="text-sm font-semibold text-blue-600">
              92%
            </span>
          </div>

          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-[92%] rounded-full bg-blue-600" />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-slate-500">
              Saldo pendiente
            </p>

            <p className="mt-1 text-lg font-semibold text-slate-900">
              Q 7,430
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Propiedades con saldo
            </p>

            <p className="mt-1 text-lg font-semibold text-slate-900">
              14
            </p>
          </div>
        </div>

        <div className="mt-auto pt-6">
          <Link
            href="/finanzas"
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 transition hover:text-blue-700"
          >
            Ver finanzas
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}