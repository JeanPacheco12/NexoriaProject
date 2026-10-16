
"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CalendarDays, CreditCard, Home, ReceiptText, UserRound } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type Charge = {
  id_transaccion: number;
  concepto: string;
  tipo_cargo: string | null;
  fecha_emision: string | null;
  fecha_vencimiento: string | null;
  estado_pago: string | null;
  monto: number;
  pagado: number;
  saldo: number;
};
type Payment = {
  id_pago: number;
  id_transaccion: number;
  monto: number;
  fecha_pago: string;
  metodo_pago: string;
  referencia: string | null;
  observaciones: string | null;
};
type Statement = {
  propiedad: {
    id_apartamento: number;
    numero_identificador: string;
    torre_bloque: string | null;
  };
  cargos: Charge[];
  pagos: Payment[];
  saldo_total: number;
};
type Movement = {
  id: string;
  date: string | null;
  type: string;
  concept: string;
  charge: number;
  payment: number;
};
function money(value: number) {
  return `Q${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
function dateText(value: string | null) {
  if (!value) return "Sin fecha";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Sin fecha";
  return date.toLocaleDateString("es-GT", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "America/Guatemala" });
}
function chargeType(value: string | null) {
  switch (value) {
    case "CUOTA_ORDINARIA": return "Cuota";
    case "CUOTA_EXTRAORDINARIA": return "Cuota extraordinaria";
    case "MULTA": return "Multa";
    case "RESERVACION": return "Reservación";
    default: return "Cargo";
  }
}
export default function AccountStatementPage() {
  const params = useParams();
  const id = String(params.id ?? "");
  const [statement, setStatement] = useState<Statement | null>(null);
  const [owner, setOwner] = useState("Sin propietario asignado");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    async function loadStatement() {
      try {
        setLoading(true);
        setError("");
        const [detailResponse, accountsResponse] = await Promise.all([
          fetch(`${API_URL}/api/finanzas/estado-cuenta/${encodeURIComponent(id)}`, {
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }),
          fetch(`${API_URL}/api/finanzas/estados-cuenta`, {
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }),
        ]);
        const detail = await detailResponse.json();
        if (!detailResponse.ok) throw new Error(detail.error || "No se pudo consultar el estado de cuenta.");
        if (!accountsResponse.ok) throw new Error("No se pudo consultar el propietario.");
        const accounts = await accountsResponse.json();
        if (!Array.isArray(accounts) || !Array.isArray(detail.cargos) || !Array.isArray(detail.pagos) || !detail.propiedad) {
          throw new Error("La información financiera recibida no es válida.");
        }
        const normalized: Statement = {
          propiedad: detail.propiedad,
          cargos: detail.cargos.map((item: Charge) => ({
            ...item,
            monto: Number(item.monto),
            pagado: Number(item.pagado),
            saldo: Number(item.saldo),
          })),
          pagos: detail.pagos.map((item: Payment) => ({ ...item, monto: Number(item.monto) })),
          saldo_total: Number(detail.saldo_total),
        };
        if (!Number.isFinite(normalized.saldo_total) || normalized.cargos.some((c) => !Number.isFinite(c.monto) || !Number.isFinite(c.pagado) || !Number.isFinite(c.saldo)) || normalized.pagos.some((p) => !Number.isFinite(p.monto))) {
          throw new Error("Se recibieron montos financieros inválidos.");
        }
        const account = accounts.find((item: { id: number }) => Number(item.id) === Number(id));
        if (!controller.signal.aborted) {
          setStatement(normalized);
          setOwner(account?.owner || "Sin propietario asignado");
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        setStatement(null);
        setError(err instanceof Error ? err.message : "Error al consultar el estado de cuenta.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadStatement();
    return () => controller.abort();
  }, [id]);
  const movements = useMemo<Movement[]>(() => {
    if (!statement) return [];
    const charges: Movement[] = statement.cargos.map((item) => ({
      id: `cargo-${item.id_transaccion}`,
      date: item.fecha_emision,
      type: chargeType(item.tipo_cargo),
      concept: item.concepto,
      charge: item.monto,
      payment: 0,
    }));
    const payments: Movement[] = statement.pagos.map((item) => ({
      id: `pago-${item.id_pago}`,
      date: item.fecha_pago,
      type: "Pago",
      concept: item.observaciones || `Pago de cargo #${item.id_transaccion} - ${item.metodo_pago}`,
      charge: 0,
      payment: item.monto,
    }));
    return [...charges, ...payments].sort((a, b) => {
      if (!a.date) return 1;
      if (!b.date) return -1;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }, [statement]);
  const totalCharges = statement?.cargos.reduce((sum, item) => sum + item.monto, 0) ?? 0;
  const totalPayments = statement?.pagos.reduce((sum, item) => sum + item.monto, 0) ?? 0;
  const hasOverdue = statement?.cargos.some((item) => item.saldo > 0 && item.fecha_vencimiento && item.fecha_vencimiento.slice(0, 10) < new Date().toLocaleDateString("en-CA", { timeZone: "America/Guatemala" })) ?? false;
  const status = statement?.saldo_total === 0 ? "Al día" : hasOverdue ? "En mora" : "Pendiente";
  const lastPayment = statement?.pagos.length
    ? [...statement.pagos].sort((a, b) => new Date(b.fecha_pago).getTime() - new Date(a.fecha_pago).getTime())[0].fecha_pago
    : null;
  const propertyCode = statement ? `${statement.propiedad.numero_identificador}${statement.propiedad.torre_bloque ? ` (${statement.propiedad.torre_bloque})` : ""}` : "";
  if (loading) {
    return <main className="min-h-screen bg-slate-50 p-6"><p className="text-sm text-slate-500">Cargando estado de cuenta...</p></main>;
  }
  if (error || !statement) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-7xl space-y-4">
          <Link href="/finanzas" className="inline-flex items-center gap-2 text-sm text-slate-600"><ArrowLeft size={17} /> Volver a finanzas</Link>
          <p role="alert" className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">{error || "Estado de cuenta no disponible."}</p>
        </div>
      </main>
    );
  }
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* ENCABEZADO */}
        <div>
          <Link href="/finanzas" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900">
            <ArrowLeft size={17} /> Volver a finanzas
          </Link>
          <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-semibold text-slate-900">Estado de cuenta</h1>
                <StatusBadge status={status} />
              </div>
              <p className="mt-1 text-sm text-slate-500">Propiedad {propertyCode}</p>
            </div>
            <Link href={`/finanzas/pagos/nuevo?property=${statement.propiedad.id_apartamento}`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium !text-white transition hover:bg-slate-800">
              <CreditCard size={18} /> Registrar pago
            </Link>
          </div>
        </div>
        {/* RESUMEN */}
        <section className="grid gap-4 md:grid-cols-4">
          <InfoCard label="Propiedad" value={propertyCode} icon={<Home size={20} />} />
          <InfoCard label="Propietario" value={owner} icon={<UserRound size={20} />} />
          <InfoCard label="Saldo actual" value={money(statement.saldo_total)} icon={<ReceiptText size={20} />} />
          <InfoCard label="Último pago" value={lastPayment ? dateText(lastPayment) : "Sin pagos"} icon={<CalendarDays size={20} />} />
        </section>
        {/* DETALLE DEL SALDO */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <h2 className="font-semibold text-slate-900">Resumen financiero</h2>
            <p className="mt-1 text-sm text-slate-500">Cargos y pagos registrados para esta propiedad.</p>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <BalanceItem label="Total cargos" value={money(totalCharges)} />
            <BalanceItem label="Total pagado" value={money(totalPayments)} />
            <BalanceItem label="Saldo pendiente" value={money(statement.saldo_total)} highlight />
          </div>
        </section>
        {/* MOVIMIENTOS */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-900">Movimientos</h2>
            <p className="mt-1 text-sm text-slate-500">Historial financiero de la propiedad.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr className="text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3">Fecha</th>
                  <th className="px-5 py-3">Tipo</th>
                  <th className="px-5 py-3">Concepto</th>
                  <th className="px-5 py-3 text-right">Cargo</th>
                  <th className="px-5 py-3 text-right">Pago</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {movements.length === 0 ? (
                  <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-500">Sin movimientos registrados.</td></tr>
                ) : movements.map((movement) => (
                  <tr key={movement.id} className="transition hover:bg-slate-50">
                    <td className="px-5 py-4 text-sm text-slate-600">{dateText(movement.date)}</td>
                    <td className="px-5 py-4"><MovementBadge type={movement.type} /></td>
                    <td className="px-5 py-4 text-sm text-slate-600">{movement.concept}</td>
                    <td className="px-5 py-4 text-right text-sm font-medium text-slate-900">{movement.charge > 0 ? money(movement.charge) : "—"}</td>
                    <td className="px-5 py-4 text-right text-sm font-medium text-emerald-600">{movement.payment > 0 ? money(movement.payment) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* TOTAL */}
          <div className="border-t border-slate-200 bg-slate-50 px-5 py-4">
            <div className="flex justify-end">
              <div className="w-full max-w-xs space-y-2">
                <TotalRow label="Total cargos" value={money(totalCharges)} />
                <TotalRow label="Total pagos" value={money(totalPayments)} />
                <div className="border-t border-slate-200 pt-2">
                  <TotalRow label="Saldo actual" value={money(statement.saldo_total)} strong />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
function InfoCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-2 font-semibold text-slate-900">{value}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">{icon}</div>
      </div>
    </div>
  );
}
function BalanceItem({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-1 text-lg font-semibold ${highlight ? "text-slate-900" : "text-slate-700"}`}>{value}</p>
    </div>
  );
}
function MovementBadge({ type }: { type: string }) {
  const styles = type === "Pago" ? "bg-emerald-50 text-emerald-700" : type === "Multa" ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-700";
  return <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${styles}`}>{type}</span>;
}
function TotalRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-8">
      <span className={strong ? "font-semibold text-slate-900" : "text-sm text-slate-500"}>{label}</span>
      <span className={strong ? "text-lg font-semibold text-slate-900" : "text-sm font-medium text-slate-700"}>{value}</span>
    </div>
  );
}
function StatusBadge({ status }: { status: string }) {
  const styles = status === "Al día" ? "bg-emerald-50 text-emerald-700" : status === "Pendiente" ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700";
  return <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${styles}`}>{status}</span>;
}
