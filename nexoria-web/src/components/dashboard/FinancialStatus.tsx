"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Wallet } from "lucide-react";
type FinancialSummary = {
  por_cobrar: number;
  recaudado_mes: number;
  propiedades_con_mora: number;
};
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
const formatCurrency = (amount: number) => `Q ${new Intl.NumberFormat("es-GT", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)}`;
function getCurrentMonth() {
  return new Intl.DateTimeFormat("es-GT", {
    timeZone: "America/Guatemala",
    month: "long",
    year: "numeric",
  }).format(new Date());
}
export default function FinancialStatus() {
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    async function loadFinancialSummary() {
      try {
        const response = await fetch(`${API_URL}/api/finanzas/resumen`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("No se pudo consultar el estado financiero.");
        const data: FinancialSummary = await response.json();
        if (!controller.signal.aborted) {
          setSummary(data);
          setError("");
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "Error al consultar finanzas.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void loadFinancialSummary();
    return () => controller.abort();
  }, []);
  return (
    <section className="nexoria-card flex h-full flex-col">
      <div className="border-b border-slate-200 px-6 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Estado financiero
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Resumen de {getCurrentMonth()}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Wallet size={20} />
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        {loading ? (
          <p className="text-sm text-slate-500">Consultando información financiera...</p>
        ) : error ? (
          <p role="alert" className="text-sm text-red-600">{error}</p>
        ) : (
          <>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Recaudado este mes
                </p>
                <p className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">
                  {formatCurrency(Number(summary?.recaudado_mes ?? 0))}
                </p>
              </div>
            </div>
            <div className="mt-6 rounded-xl bg-blue-50 px-4 py-4">
              <p className="text-sm font-medium text-blue-700">
                Recaudación registrada
              </p>
              <p className="mt-1 text-sm text-blue-600">
                Total de pagos recibidos durante el mes actual.
              </p>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-500">
                  Saldo pendiente total
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {formatCurrency(Number(summary?.por_cobrar ?? 0))}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-500">
                  Propiedades con mora
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {summary?.propiedades_con_mora ?? 0}
                </p>
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-400">
              El saldo pendiente incluye cargos de distintos períodos.
            </p>
          </>
        )}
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