import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CreditCard,
  Home,
  ReceiptText,
  UserRound,
} from "lucide-react";

const account = {
  property: "A-01",
  owner: "Carlos López",
  status: "Pendiente",
  balance: 250,
  lastPayment: "05/09/2026",
};

const movements = [
  {
    id: 1,
    date: "01/09/2026",
    type: "Cuota",
    concept: "Cuota de mantenimiento - Septiembre",
    charge: 500,
    payment: 0,
  },
  {
    id: 2,
    date: "05/09/2026",
    type: "Pago",
    concept: "Pago con tarjeta",
    charge: 0,
    payment: 500,
  },
  {
    id: 3,
    date: "08/09/2026",
    type: "Multa",
    concept: "Incumplimiento de reglamento",
    charge: 250,
    payment: 0,
  },
];

export default function AccountStatementPage() {
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* ENCABEZADO */}

        <div>
          <Link
            href="/finanzas"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
          >
            <ArrowLeft size={17} />
            Volver a finanzas
          </Link>

          <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-semibold text-slate-900">
                  Estado de cuenta
                </h1>

                <StatusBadge status={account.status} />
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Propiedad {account.property}
              </p>
            </div>

            <Link
              href={`/finanzas/pagos/nuevo?property=${account.property}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              <CreditCard size={18} />
              Registrar pago
            </Link>
          </div>
        </div>

        {/* RESUMEN */}

        <section className="grid gap-4 md:grid-cols-4">
          <InfoCard
            label="Propiedad"
            value={account.property}
            icon={<Home size={20} />}
          />

          <InfoCard
            label="Propietario"
            value={account.owner}
            icon={<UserRound size={20} />}
          />

          <InfoCard
            label="Saldo actual"
            value={`Q${account.balance.toLocaleString("en-US", {
              minimumFractionDigits: 2,
            })}`}
            icon={<ReceiptText size={20} />}
          />

          <InfoCard
            label="Último pago"
            value={account.lastPayment}
            icon={<CalendarDays size={20} />}
          />
        </section>

        {/* DETALLE DEL SALDO */}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <h2 className="font-semibold text-slate-900">
              Resumen financiero
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Cargos y pagos registrados para esta propiedad.
            </p>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <BalanceItem
              label="Total cargos"
              value="Q750.00"
            />

            <BalanceItem
              label="Total pagado"
              value="Q500.00"
            />

            <BalanceItem
              label="Saldo pendiente"
              value="Q250.00"
              highlight
            />
          </div>
        </section>

        {/* MOVIMIENTOS */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-900">
              Movimientos
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Historial financiero de la propiedad.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr className="text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3">
                    Fecha
                  </th>

                  <th className="px-5 py-3">
                    Tipo
                  </th>

                  <th className="px-5 py-3">
                    Concepto
                  </th>

                  <th className="px-5 py-3 text-right">
                    Cargo
                  </th>

                  <th className="px-5 py-3 text-right">
                    Pago
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {movements.map((movement) => (
                  <tr
                    key={movement.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4 text-sm text-slate-600">
                      {movement.date}
                    </td>

                    <td className="px-5 py-4">
                      <MovementBadge
                        type={movement.type}
                      />
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {movement.concept}
                    </td>

                    <td className="px-5 py-4 text-right text-sm font-medium text-slate-900">
                      {movement.charge > 0
                        ? `Q${movement.charge.toLocaleString(
                            "en-US",
                            {
                              minimumFractionDigits: 2,
                            }
                          )}`
                        : "—"}
                    </td>

                    <td className="px-5 py-4 text-right text-sm font-medium text-emerald-600">
                      {movement.payment > 0
                        ? `Q${movement.payment.toLocaleString(
                            "en-US",
                            {
                              minimumFractionDigits: 2,
                            }
                          )}`
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* TOTAL */}

          <div className="border-t border-slate-200 bg-slate-50 px-5 py-4">
            <div className="flex justify-end">
              <div className="w-full max-w-xs space-y-2">
                <TotalRow
                  label="Total cargos"
                  value="Q750.00"
                />

                <TotalRow
                  label="Total pagos"
                  value="Q500.00"
                />

                <div className="border-t border-slate-200 pt-2">
                  <TotalRow
                    label="Saldo actual"
                    value="Q250.00"
                    strong
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function InfoCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">
            {label}
          </p>

          <p className="mt-2 font-semibold text-slate-900">
            {value}
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          {icon}
        </div>
      </div>
    </div>
  );
}

function BalanceItem({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-sm text-slate-500">
        {label}
      </p>

      <p
        className={`mt-1 text-lg font-semibold ${
          highlight
            ? "text-slate-900"
            : "text-slate-700"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function MovementBadge({
  type,
}: {
  type: string;
}) {
  const styles =
    type === "Pago"
      ? "bg-emerald-50 text-emerald-700"
      : type === "Multa"
      ? "bg-red-50 text-red-700"
      : "bg-slate-100 text-slate-700";

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium ${styles}`}
    >
      {type}
    </span>
  );
}

function TotalRow({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-8">
      <span
        className={
          strong
            ? "font-semibold text-slate-900"
            : "text-sm text-slate-500"
        }
      >
        {label}
      </span>

      <span
        className={
          strong
            ? "text-lg font-semibold text-slate-900"
            : "text-sm font-medium text-slate-700"
        }
      >
        {value}
      </span>
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const styles =
    status === "Al día"
      ? "bg-emerald-50 text-emerald-700"
      : status === "Pendiente"
      ? "bg-amber-50 text-amber-700"
      : "bg-red-50 text-red-700";

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium ${styles}`}
    >
      {status}
    </span>
  );
}