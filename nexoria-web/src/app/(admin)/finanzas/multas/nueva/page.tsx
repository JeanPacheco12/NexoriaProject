
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays, CircleDollarSign, FileText, Home } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type Property = {
  id: number;
  property: string;
  torre_bloque: string | null;
  owner: string;
};
export default function NewFinePage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({
    property: "",
    reason: "",
    amount: "",
    date: "",
  });
  useEffect(() => {
    const controller = new AbortController();
    async function loadProperties() {
      try {
        setLoading(true);
        const response = await fetch(`${API_URL}/api/finanzas/estados-cuenta`, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("No se pudieron consultar las propiedades.");
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error("Respuesta de propiedades inválida.");
        if (!controller.signal.aborted) {
          setProperties(data.map((item) => ({
            id: Number(item.id),
            property: String(item.property),
            torre_bloque: item.torre_bloque ?? null,
            owner: String(item.owner ?? "Sin propietario asignado"),
          })));
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "Error al consultar propiedades.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadProperties();
    return () => controller.abort();
  }, []);
  function handleChange(event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = event.target;
    setError("");
    setSuccess("");
    setForm((current) => ({ ...current, [name]: value }));
  }
  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (saving || loading) return;
    setError("");
    setSuccess("");
    const amount = Number(form.amount);
    if (!form.property || !form.reason.trim() || !form.date || !Number.isFinite(amount) || amount <= 0) {
      setError("Completa todos los campos con un monto mayor que cero.");
      return;
    }
    if (Math.abs(amount * 100 - Math.round(amount * 100)) > 0.000001) {
      setError("El monto debe tener como máximo dos decimales.");
      return;
    }
    if (!properties.some((item) => item.id === Number(form.property))) {
      setError("Selecciona una propiedad válida.");
      return;
    }
    try {
      setSaving(true);
      const response = await fetch(`${API_URL}/api/finanzas/cargos`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_apartamento: Number(form.property),
          tipo_cargo: "MULTA",
          concepto: form.reason.trim(),
          monto: amount,
          fecha_vencimiento: form.date,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo registrar la multa.");
      setSuccess("Multa registrada correctamente en Cloud SQL.");
      setForm((current) => ({ ...current, reason: "", amount: "", date: "" }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al registrar la multa.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <Link href="/finanzas" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900">
            <ArrowLeft size={17} /> Volver a finanzas
          </Link>
          <div className="mt-4">
            <h1 className="text-2xl font-semibold text-slate-900">Registrar multa</h1>
            <p className="mt-1 text-sm text-slate-500">Agrega una multa al estado de cuenta de una propiedad.</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="grid gap-6 md:grid-cols-2">
            <FormField label="Propiedad" icon={<Home size={18} />}>
              <select name="property" value={form.property} onChange={handleChange} disabled={loading || saving} required className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none transition focus:border-slate-400">
                <option value="">{loading ? "Cargando propiedades..." : "Seleccionar propiedad"}</option>
                {properties.map((item) => (
                  <option key={item.id} value={item.id}>{item.property}{item.torre_bloque ? ` (${item.torre_bloque})` : ""} - {item.owner}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Monto" icon={<CircleDollarSign size={18} />}>
              <input type="number" name="amount" value={form.amount} onChange={handleChange} placeholder="250.00" min="0.01" step="0.01" required className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400" />
            </FormField>
            <div className="md:col-span-2">
              <FormField label="Motivo" icon={<FileText size={18} />}>
                <input type="text" name="reason" value={form.reason} onChange={handleChange} placeholder="Ej. Incumplimiento de reglamento" maxLength={500} required className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400" />
              </FormField>
            </div>
            <div className="md:col-span-2">
              <FormField label="Fecha de vencimiento" icon={<CalendarDays size={18} />}>
                <input type="date" name="date" value={form.date} onChange={handleChange} required className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none transition focus:border-slate-400" />
              </FormField>
            </div>
          </div>
          {error && <p role="alert" className="mt-5 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">{error}</p>}
          {success && <p role="status" className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-700">{success}</p>}
          <div className="mt-6 flex justify-end gap-3">
            <Link href="/finanzas" className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">Cancelar</Link>
            <button type="submit" disabled={saving || loading || properties.length === 0} className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50">
              {saving ? "Registrando..." : "Registrar multa"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
function FormField({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">{label}</label>
      <div className="relative">
        <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">{icon}</div>
        <div className="[&>input]:pl-11 [&>select]:pl-11">{children}</div>
      </div>
    </div>
  );
}
