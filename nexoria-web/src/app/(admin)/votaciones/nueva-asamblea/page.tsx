
"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock3, FileText, ListChecks, MapPin, Plus, Trash2, Users } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type AgendaItem = { id: number; title: string };
function fechaAsambleaValida(fecha: string, hora: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !/^\d{2}:\d{2}$/.test(hora)) return false;
  const valor = `${fecha}T${hora}:00-06:00`;
  const objeto = new Date(valor);
  if (Number.isNaN(objeto.getTime())) return false;
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Guatemala",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    hourCycle: "h23",
  }).formatToParts(objeto);
  const obtener = (tipo: string) => partes.find((parte) => parte.type === tipo)?.value || "";
  return `${obtener("year")}-${obtener("month")}-${obtener("day")}T${obtener("hour").replace("24", "00")}:${obtener("minute")}` === `${fecha}T${hora}`;
}
export default function NewAssemblyPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: "",
    type: "",
    description: "",
    date: "",
    time: "",
    location: "",
  });
  const [agenda, setAgenda] = useState<AgendaItem[]>([{ id: 1, title: "" }]);
  const [siguienteId, setSiguienteId] = useState(2);
  const [guardando, setGuardando] = useState(false);
  const [errorGeneral, setErrorGeneral] = useState("");
  function handleChange(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrorGeneral("");
  }
  function handleAgendaChange(id: number, value: string) {
    setAgenda((current) => current.map((item) => item.id === id ? { ...item, title: value } : item));
    setErrorGeneral("");
  }
  function addAgendaItem() {
    if (agenda.length >= 100) {
      setErrorGeneral("La agenda permite un máximo de 100 puntos.");
      return;
    }
    setAgenda((current) => [...current, { id: siguienteId, title: "" }]);
    setSiguienteId((current) => current + 1);
    setErrorGeneral("");
  }
  function removeAgendaItem(id: number) {
    if (agenda.length <= 1) return;
    setAgenda((current) => current.filter((item) => item.id !== id));
    setErrorGeneral("");
  }
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (guardando) return;
    setErrorGeneral("");
    if (!form.title.trim() || form.title.trim().length > 200) {
      setErrorGeneral("Ingresa un título válido de máximo 200 caracteres.");
      return;
    }
    if (!["Ordinaria", "Extraordinaria"].includes(form.type)) {
      setErrorGeneral("Selecciona un tipo de asamblea.");
      return;
    }
    if (!form.description.trim() || form.description.trim().length > 10000) {
      setErrorGeneral("La descripción es obligatoria y no puede superar 10000 caracteres.");
      return;
    }
    if (!form.location.trim() || form.location.trim().length > 200) {
      setErrorGeneral("Ingresa un lugar válido de máximo 200 caracteres.");
      return;
    }
    if (!fechaAsambleaValida(form.date, form.time)) {
      setErrorGeneral("La fecha y hora de la asamblea no son válidas.");
      return;
    }
    const puntos = agenda.map((item) => item.title.trim());
    if (puntos.length === 0 || puntos.some((punto) => !punto || punto.length > 250)) {
      setErrorGeneral("Completa todos los puntos de agenda. Cada uno permite hasta 250 caracteres.");
      return;
    }
    try {
      setGuardando(true);
      const response = await fetch(`${API_URL}/api/asambleas`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titulo: form.title.trim(),
          tipo: form.type === "Ordinaria" ? "ORDINARIA" : "EXTRAORDINARIA",
          descripcion: form.description.trim(),
          fecha_asamblea: `${form.date}T${form.time}:00-06:00`,
          ubicacion: form.location.trim(),
          agenda: puntos,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo registrar la asamblea.");
      if (!data.asamblea?.id_asamblea) throw new Error("No se recibió confirmación del registro. Verifica las asambleas antes de intentar nuevamente.");
      router.push("/votaciones");
      router.refresh();
    } catch (error) {
      setErrorGeneral(error instanceof Error ? error.message : "Ocurrió un error al registrar la asamblea.");
    } finally {
      setGuardando(false);
    }
  }
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Encabezado */}
        <div className="flex items-center gap-4">
          <Link href="/votaciones" className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Nueva asamblea</h1>
            <p className="mt-1 text-sm text-slate-500">Programa una nueva asamblea para la comunidad.</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Información general */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="font-semibold text-slate-900">Información general</h2>
              <p className="mt-1 text-sm text-slate-500">Define los datos principales de la asamblea.</p>
            </div>
            <div className="space-y-5">
              <FormField label="Título de la asamblea" icon={<Users size={18} />}>
                <input type="text" name="title" value={form.title} onChange={handleChange} maxLength={200} placeholder="Ej. Asamblea General Ordinaria 2026" required disabled={guardando} className={inputStyles} />
              </FormField>
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label htmlFor="tipo-asamblea" className="mb-2 block text-sm font-medium text-slate-700">Tipo de asamblea</label>
                  <select id="tipo-asamblea" name="type" value={form.type} onChange={handleChange} required disabled={guardando} className={inputStyles}>
                    <option value="">Selecciona un tipo</option>
                    <option value="Ordinaria">Ordinaria</option>
                    <option value="Extraordinaria">Extraordinaria</option>
                  </select>
                </div>
              </div>
              <FormField label="Descripción" icon={<FileText size={18} />} textarea>
                <textarea name="description" value={form.description} onChange={handleChange} placeholder="Describe brevemente el propósito de la asamblea..." rows={4} required disabled={guardando} className={`${inputStyles} resize-none`} />
              </FormField>
            </div>
          </section>
          {/* Fecha y lugar */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="font-semibold text-slate-900">Fecha y lugar</h2>
              <p className="mt-1 text-sm text-slate-500">Indica cuándo y dónde se realizará.</p>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <FormField label="Fecha" icon={<CalendarDays size={18} />}>
                <input type="date" name="date" value={form.date} onChange={handleChange} required disabled={guardando} className={inputStyles} />
              </FormField>
              <FormField label="Hora" icon={<Clock3 size={18} />}>
                <input type="time" name="time" value={form.time} onChange={handleChange} required disabled={guardando} className={inputStyles} />
              </FormField>
              <div className="md:col-span-2">
                <FormField label="Lugar" icon={<MapPin size={18} />}>
                  <input type="text" name="location" value={form.location} onChange={handleChange} maxLength={200} placeholder="Ej. Salón social" required disabled={guardando} className={inputStyles} />
                </FormField>
              </div>
            </div>
          </section>
          {/* Agenda */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-semibold text-slate-900">Agenda</h2>
                <p className="mt-1 text-sm text-slate-500">Agrega los temas que serán tratados durante la asamblea.</p>
              </div>
              <button type="button" onClick={addAgendaItem} disabled={guardando || agenda.length >= 100} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50">
                <Plus size={17} /> Agregar punto
              </button>
            </div>
            <div className="space-y-3">
              {agenda.map((item, index) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-semibold text-slate-600">{index + 1}</div>
                  <div className="relative flex-1">
                    <ListChecks size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input type="text" value={item.title} onChange={(event) => handleAgendaChange(item.id, event.target.value)} maxLength={250} placeholder={`Punto ${index + 1} de la agenda`} required disabled={guardando} className={inputStyles} />
                  </div>
                  <button type="button" onClick={() => removeAgendaItem(item.id)} disabled={guardando || agenda.length === 1} title="Eliminar punto" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          </section>
          {errorGeneral && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3"><p className="text-sm font-medium text-red-700">{errorGeneral}</p></div>}
          {/* Acciones */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link href="/votaciones" className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50">Cancelar</Link>
            <button type="submit" disabled={guardando} className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50">
              {guardando ? "Guardando..." : "Crear asamblea"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
const inputStyles = "w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 disabled:opacity-60";
function FormField({ label, icon, children, textarea = false }: { label: string; icon: React.ReactNode; children: React.ReactNode; textarea?: boolean }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">{label}</label>
      <div className="relative">
        <div className={`pointer-events-none absolute left-4 text-slate-400 ${textarea ? "top-4" : "top-1/2 -translate-y-1/2"}`}>{icon}</div>
        {children}
      </div>
    </div>
  );
}
