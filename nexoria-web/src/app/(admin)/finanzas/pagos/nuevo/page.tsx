
"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Banknote, CreditCard, FileText, Home, ReceiptText, Wallet } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type Property = {
  id: number;
  property: string;
  torre_bloque: string | null;
  owner: string;
  balance: number;
};
type Charge = {
  id_transaccion: number;
  concepto: string;
  tipo_cargo: string | null;
  monto: number;
  pagado: number;
  saldo: number;
  fecha_vencimiento: string | null;
};
type Statement = {
  cargos: Charge[];
  saldo_total: number;
};
function formatMoney(value: number) {
  return `Q${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
export default function NewPaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialProperty = searchParams.get("property") || "";
  const [properties, setProperties] = useState<Property[]>([]);
  const [charges, setCharges] = useState<Charge[]>([]);
  const [loadingProperties, setLoadingProperties] = useState(true);
  const [loadingCharges, setLoadingCharges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({
    property: initialProperty,
    charge: "",
    amount: "",
    paymentMethod: "EFECTIVO",
    reference: "",
    observations: "",
  });
  useEffect(() => {
    const controller = new AbortController();
    async function loadProperties() {
      try {
        setLoadingProperties(true);
        setError("");
        const response = await fetch(`${API_URL}/api/finanzas/estados-cuenta`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("No se pudieron consultar las propiedades.");
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error("Respuesta de propiedades inválida.");
        const records: Property[] = data.map((item) => ({
          id: Number(item.id),
          property: String(item.property ?? ""),
          torre_bloque: item.torre_bloque ?? null,
          owner: String(item.owner ?? "Sin propietario asignado"),
          balance: Number(item.balance),
        }));
        if (records.some((item) => !Number.isSafeInteger(item.id) || item.id <= 0 || !Number.isFinite(item.balance))) {
          throw new Error("La información de propiedades no es válida.");
        }
        if (!controller.signal.aborted) setProperties(records);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Error al cargar propiedades.");
      } finally {
        if (!controller.signal.aborted) setLoadingProperties(false);
      }
    }
    loadProperties();
    return () => controller.abort();
  }, []);
  useEffect(() => {
    if (!form.property) {
      setCharges([]);
      setLoadingCharges(false);
      return;
    }
    const controller = new AbortController();
    async function loadCharges() {
      try {
        setLoadingCharges(true);
        setError("");
        setCharges([]);
        const response = await fetch(`${API_URL}/api/finanzas/estado-cuenta/${encodeURIComponent(form.property)}`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        const data: Statement & { error?: string } = await response.json();
        if (!response.ok) throw new Error(data.error || "No se pudieron consultar los cargos.");
        if (!Array.isArray(data.cargos)) throw new Error("Respuesta de cargos inválida.");
        const pendientes = data.cargos.map((item) => ({
          ...item,
          id_transaccion: Number(item.id_transaccion),
          monto: Number(item.monto),
          pagado: Number(item.pagado),
          saldo: Number(item.saldo),
        })).filter((item) => item.saldo > 0);
        if (pendientes.some((item) => !Number.isSafeInteger(item.id_transaccion) || !Number.isFinite(item.saldo))) {
          throw new Error("Se recibieron cargos inválidos.");
        }
        if (!controller.signal.aborted) setCharges(pendientes);
      } catch (err) {
        if (controller.signal.aborted) return;
        setCharges([]);
        setError(err instanceof Error ? err.message : "Error al cargar cargos.");
      } finally {
        if (!controller.signal.aborted) setLoadingCharges(false);
      }
    }
    loadCharges();
    return () => controller.abort();
  }, [form.property]);
  const selectedProperty = useMemo(
    () => properties.find((item) => String(item.id) === form.property),
    [properties, form.property]
  );
  const selectedCharge = useMemo(
    () => charges.find((item) => String(item.id_transaccion) === form.charge),
    [charges, form.charge]
  );
  const totalPending = charges.reduce((total, item) => total + item.saldo, 0);
  function handleChange(event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = event.target;
    setError("");
    setSuccess("");
    if (name === "property") {
      setForm((current) => ({ ...current, property: value, charge: "", amount: "" }));
      return;
    }
    if (name === "charge") {
      setForm((current) => ({ ...current, charge: value, amount: "" }));
      return;
    }
    setForm((current) => ({ ...current, [name]: value }));
  }
  function handleFullPayment() {
    if (!selectedCharge) return;
    setForm((current) => ({ ...current, amount: selectedCharge.saldo.toFixed(2) }));
  }
  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (saving || loadingCharges || loadingProperties) return;
    setError("");
    setSuccess("");
    const amount = Number(form.amount);
    if (!selectedProperty || !selectedCharge) {
      setError("Selecciona una propiedad y un cargo pendiente.");
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0 || Math.abs(amount * 100 - Math.round(amount * 100)) > 0.000001) {
      setError("Ingresa un monto válido, mayor que cero y con máximo dos decimales.");
      return;
    }
    if (Math.round(amount * 100) > Math.round(selectedCharge.saldo * 100)) {
      setError("El monto no puede superar el saldo pendiente.");
      return;
    }
    if (form.reference.length > 100) {
      setError("La referencia no puede superar 100 caracteres.");
      return;
    }
    try {
      setSaving(true);
      const response = await fetch(`${API_URL}/api/finanzas/pagos`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_transaccion: selectedCharge.id_transaccion,
          monto: amount,
          metodo_pago: form.paymentMethod,
          referencia: form.reference.trim() || null,
          observaciones: form.observations.trim() || null,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo registrar el pago.");
      setSuccess(`Pago de ${formatMoney(amount)} registrado correctamente. Saldo restante: ${formatMoney(Number(data.saldo_pendiente))}.`);
      setForm((current) => ({ ...current, charge: "", amount: "", reference: "", observations: "" }));
      const updatedResponse = await fetch(`${API_URL}/api/finanzas/estado-cuenta/${selectedProperty.id}`, {
        credentials: "include",
        cache: "no-store",
      });
      if (updatedResponse.ok) {
        const updated = await updatedResponse.json();
        if (Array.isArray(updated.cargos)) {
          setCharges(updated.cargos.map((item: Charge) => ({
            ...item,
            id_transaccion: Number(item.id_transaccion),
            monto: Number(item.monto),
            pagado: Number(item.pagado),
            saldo: Number(item.saldo),
          })).filter((item: Charge) => item.saldo > 0));
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al registrar el pago.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <Link href="/finanzas" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900">
            <ArrowLeft size={17} />
            Volver a finanzas
          </Link>
          <div className="mt-4">
            <h1 className="text-2xl font-semibold text-slate-900">Registrar pago</h1>
            <p className="mt-1 text-sm text-slate-500">Registra pagos de cuotas y multas asociados a las propiedades del residencial.</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="grid gap-6 md:grid-cols-2">
            <FormField label="Propiedad" icon={<Home size={18} />}>
              <select name="property" value={form.property} onChange={handleChange} disabled={loadingProperties || saving} required className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none focus:border-slate-400 disabled:bg-slate-100">
                <option value="">{loadingProperties ? "Cargando propiedades..." : "Seleccionar propiedad"}</option>
                {properties.map((item) => (
                  <option key={item.id} value={item.id}>{item.property}{item.torre_bloque ? ` (${item.torre_bloque})` : ""} - {item.owner}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Cargo pendiente" icon={<ReceiptText size={18} />}>
              <select name="charge" value={form.charge} onChange={handleChange} disabled={!form.property || loadingCharges || saving} required className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none focus:border-slate-400 disabled:bg-slate-100">
                <option value="">{loadingCharges ? "Cargando cargos..." : "Seleccionar cargo"}</option>
                {charges.map((item) => (
                  <option key={item.id_transaccion} value={item.id_transaccion}>{item.concepto} - {formatMoney(item.saldo)}</option>
                ))}
              </select>
            </FormField>
            <div className="md:col-span-2 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Saldo total de la propiedad</p>
                <p className="mt-1 text-xl font-semibold text-slate-900">{formatMoney(totalPending)}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Saldo del cargo seleccionado</p>
                <p className="mt-1 text-xl font-semibold text-slate-900">{selectedCharge ? formatMoney(selectedCharge.saldo) : "—"}</p>
              </div>
            </div>
            <FormField label="Monto a pagar" icon={<CircleDollarSignIcon />}>
              <input type="number" name="amount" value={form.amount} onChange={handleChange} placeholder="0.00" min="0.01" step="0.01" required disabled={!selectedCharge || saving} className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-400 disabled:bg-slate-100" />
            </FormField>
            <div className="flex items-end">
              <button type="button" onClick={handleFullPayment} disabled={!selectedCharge || saving} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50">Pagar saldo completo</button>
            </div>
            <FormField label="Método de pago" icon={<CreditCard size={18} />}>
              <select name="paymentMethod" value={form.paymentMethod} onChange={handleChange} disabled={saving} className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none focus:border-slate-400">
                <option value="EFECTIVO">Efectivo</option>
                <option value="TRANSFERENCIA">Transferencia</option>
                <option value="TARJETA">Tarjeta</option>
                <option value="DEPOSITO">Depósito</option>
              </select>
            </FormField>
            <FormField label="Referencia (opcional)" icon={<FileText size={18} />}>
              <input type="text" name="reference" value={form.reference} onChange={handleChange} placeholder="Número de comprobante" maxLength={100} disabled={saving} className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-400 disabled:bg-slate-100" />
            </FormField>
            <div className="md:col-span-2">
              <FormField label="Observaciones (opcional)" icon={<FileText size={18} />}>
                <textarea name="observations" value={form.observations} onChange={handleChange} placeholder="Comentarios sobre el pago..." rows={3} disabled={saving} className="w-full resize-none rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-400 disabled:bg-slate-100" />
              </FormField>
            </div>
          </div>
          {form.property && !loadingCharges && charges.length === 0 && !error && (
            <p className="mt-5 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">Esta propiedad no tiene cargos pendientes.</p>
          )}
          {error && <p role="alert" className="mt-5 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">{error}</p>}
          {success && <p role="status" className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-700">{success}</p>}
          <div className="mt-6 flex justify-end gap-3">
            <Link href={form.property ? `/finanzas/estado-cuenta/${form.property}` : "/finanzas"} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">Cancelar</Link>
            <button type="submit" disabled={saving || loadingCharges || loadingProperties || !selectedCharge} className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50">
              <Wallet size={17} />
              {saving ? "Registrando..." : "Registrar pago"}
            </button>
          </div>
        </form>
        <p className="text-xs text-slate-500">Los pagos se registran manualmente. Esta operación no realiza cargos bancarios ni confirma transferencias con entidades financieras.</p>
      </div>
    </main>
  );
}
function CircleDollarSignIcon() {
  return <Banknote size={18} />;
}
function FormField({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">{label}</label>
      <div className="relative">
        <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">{icon}</div>
        <div className="[&>input]:pl-11 [&>select]:pl-11 [&>textarea]:pl-11">{children}</div>
      </div>
    </div>
  );
}
