
"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock3, FileText, ListChecks, MapPin, Plus, Trash2, Users } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type AgendaItem = { id: number; title: string };
type AsambleaAPI = { id_asamblea: number; titulo: string; tipo: string; descripcion: string | null; fecha_asamblea: string; ubicacion: string; estado: string };
type AgendaAPI = { id_agenda: number; titulo: string; orden: number };
function fechaGuatemala(valor: string) {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return { date: "", time: "" };
  const partes = new Intl.DateTimeFormat("en-US", { timeZone: "America/Guatemala", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false, hourCycle: "h23" }).formatToParts(fecha);
  const obtener = (tipo: string) => partes.find((parte) => parte.type === tipo)?.value || "";
  return { date: `${obtener("year")}-${obtener("month")}-${obtener("day")}`, time: `${obtener("hour").replace("24", "00")}:${obtener("minute")}` };
}
function fechaValida(date: string, time: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return false;
  const valor = `${date}T${time}:00-06:00`;
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return false;
  const normalizada = fechaGuatemala(valor);
  return normalizada.date === date && normalizada.time === time;
}
export default function EditAssemblyPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id ?? "");
  const siguienteId = useRef(1);
  const [asamblea, setAsamblea] = useState<AsambleaAPI | null>(null);
  const [form, setForm] = useState({ title: "", type: "", description: "", date: "", time: "", location: "" });
  const [agenda, setAgenda] = useState<AgendaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    async function cargarAsamblea() {
      try {
        setLoading(true);
        setError("");
        const response = await fetch(`${API_URL}/api/asambleas/${encodeURIComponent(id)}`, { credentials: "include", cache: "no-store", signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "No se pudo consultar la asamblea.");
        if (!data.asamblea?.id_asamblea || !Array.isArray(data.agenda)) throw new Error("La información de la asamblea es inválida.");
        if (controller.signal.aborted) return;
        const item: AsambleaAPI = data.asamblea;
        const fecha = fechaGuatemala(item.fecha_asamblea);
        const puntos: AgendaItem[] = (data.agenda as AgendaAPI[]).map((punto) => ({ id: punto.id_agenda, title: punto.titulo }));
        siguienteId.current = Math.max(1, ...puntos.map((punto) => punto.id)) + 1;
        setAsamblea(item);
        setForm({
          title: item.titulo,
          type: item.tipo === "ORDINARIA" ? "Ordinaria" : "Extraordinaria",
          description: item.descripcion || "",
          date: fecha.date,
          time: fecha.time,
          location: item.ubicacion,
        });
        setAgenda(puntos.length > 0 ? puntos : [{ id: siguienteId.current++, title: "" }]);
      } catch (err) {
        if (!controller.signal.aborted) {
          setAsamblea(null);
          setError(err instanceof Error ? err.message : "No se pudo cargar la asamblea.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void cargarAsamblea();
    return () => controller.abort();
  }, [id]);
  function handleChange(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError("");
  }
  function handleAgendaChange(idPunto: number, value: string) {
    setAgenda((current) => current.map((item) => item.id === idPunto ? { ...item, title: value } : item));
    setError("");
  }
  function addAgendaItem() {
    if (agenda.length >= 100) return;
    const nuevoId = siguienteId.current++;
    setAgenda((current) => [...current, { id: nuevoId, title: "" }]);
  }
  function removeAgendaItem(idPunto: number) {
    if (agenda.length <= 1) return;
    setAgenda((current) => current.filter((item) => item.id !== idPunto));
  }
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !asamblea || asamblea.estado !== "PROGRAMADA") return;
    setError("");
    if (!form.title.trim() || form.title.trim().length > 200) return setError("Ingresa un título válido de máximo 200 caracteres.");
    if (!["Ordinaria", "Extraordinaria"].includes(form.type)) return setError("Selecciona un tipo válido de asamblea.");
    if (!form.description.trim() || form.description.trim().length > 10000) return setError("La descripción es obligatoria (máximo 10000 caracteres).");
    if (!form.location.trim() || form.location.trim().length > 200) return setError("Ingresa un lugar válido de máximo 200 caracteres.");
    if (!fechaValida(form.date, form.time)) return setError("La fecha u hora de la asamblea no es válida.");
    const puntos = agenda.map((item) => item.title.trim());
    if (puntos.length < 1 || puntos.length > 100 || puntos.some((punto) => !punto || punto.length > 250)) return setError("La agenda debe contener entre 1 y 100 puntos completos, de máximo 250 caracteres cada uno.");
    try {
      setSaving(true);
      const response = await fetch(`${API_URL}/api/asambleas/${asamblea.id_asamblea}`, {
        method: "PUT",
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
      if (!response.ok) throw new Error(data.error || "No se pudo actualizar la asamblea.");
      if (!data.asamblea?.id_asamblea) throw new Error("El servidor no confirmó la actualización. Revisa el detalle antes de volver a guardar.");
      router.push(`/votaciones/asambleas/${asamblea.id_asamblea}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar la asamblea.");
    } finally {
      setSaving(false);
    }
  }
  if (loading) return <main className="min-h-screen bg-slate-50 p-6"><div className="mx-auto max-w-4xl text-sm text-slate-500">Cargando asamblea...</div></main>;
  if (!asamblea) return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-xl font-semibold text-slate-900">Asamblea no encontrada</h1>
        <p role="alert" className="mt-2 text-sm text-slate-500">{error || "El registro solicitado no existe."}</p>
        <Link href="/votaciones" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm text-white"><ArrowLeft size={18} /> Volver a asambleas</Link>
      </div>
    </main>
  );
  if (asamblea.estado !== "PROGRAMADA") return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-4xl space-y-5">
        <Link href={`/votaciones/asambleas/${asamblea.id_asamblea}`} className="inline-flex items-center gap-2 text-sm text-slate-600"><ArrowLeft size={18} /> Volver al detalle</Link>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <h1 className="text-lg font-semibold text-amber-900">Esta asamblea no puede editarse</h1>
          <p className="mt-2 text-sm text-amber-700">Solo se permite editar asambleas programadas. Esta asamblea ya cambió de estado.</p>
        </div>
      </div>
    </main>
  );
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Encabezado */}
        <div className="flex items-center gap-4">
          <Link href={`/votaciones/asambleas/${asamblea.id_asamblea}`} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"><ArrowLeft size={18} /></Link>
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Editar asamblea</h1>
            <p className="mt-1 text-sm text-slate-500">Modifica la información y agenda de la asamblea.</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Información general */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="font-semibold text-slate-900">Información general</h2>
              <p className="mt-1 text-sm text-slate-500">Información principal de la asamblea.</p>
            </div>
            <div className="space-y-5">
              <FormField label="Título de la asamblea" icon={<Users size={18} />}>
                <input type="text" name="title" value={form.title} onChange={handleChange} maxLength={200} required disabled={saving} className={inputStyles} />
              </FormField>
              <FormField label="Tipo de asamblea" icon={<ListChecks size={18} />}>
                <select name="type" value={form.type} onChange={handleChange} required disabled={saving} className={inputStyles}>
                  <option value="Ordinaria">Ordinaria</option>
                  <option value="Extraordinaria">Extraordinaria</option>
                </select>
              </FormField>
              <FormField label="Descripción" icon={<FileText size={18} />} textarea>
                <textarea name="description" value={form.description} onChange={handleChange} maxLength={10000} rows={4} required disabled={saving} className={`${inputStyles} resize-none`} />
              </FormField>
            </div>
          </section>
          {/* Fecha y lugar */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="font-semibold text-slate-900">Fecha y lugar</h2>
              <p className="mt-1 text-sm text-slate-500">Modifica cuándo y dónde se realizará la asamblea.</p>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <FormField label="Fecha" icon={<CalendarDays size={18} />}>
                <input type="date" name="date" value={form.date} onChange={handleChange} required disabled={saving} className={inputStyles} />
              </FormField>
              <FormField label="Hora" icon={<Clock3 size={18} />}>
                <input type="time" name="time" value={form.time} onChange={handleChange} required disabled={saving} className={inputStyles} />
              </FormField>
              <div className="md:col-span-2">
                <FormField label="Lugar" icon={<MapPin size={18} />}>
                  <input type="text" name="location" value={form.location} onChange={handleChange} maxLength={200} required disabled={saving} className={inputStyles} />
                </FormField>
              </div>
            </div>
          </section>
          {/* Agenda */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="font-semibold text-slate-900">Agenda</h2>
                <p className="mt-1 text-sm text-slate-500">Modifica los temas que serán tratados durante la asamblea.</p>
              </div>
              <button type="button" onClick={addAgendaItem} disabled={saving || agenda.length >= 100} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"><Plus size={17} /> Agregar punto</button>
            </div>
            <div className="space-y-3">
              {agenda.map((item, index) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-semibold text-slate-600">{index + 1}</div>
                  <div className="relative flex-1">
                    <ListChecks size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input type="text" value={item.title} onChange={(event) => handleAgendaChange(item.id, event.target.value)} maxLength={250} placeholder={`Punto ${index + 1}`} required disabled={saving} className={inputStyles} />
                  </div>
                  <button type="button" onClick={() => removeAgendaItem(item.id)} disabled={saving || agenda.length <= 1} title="Eliminar punto" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"><Trash2 size={18} /></button>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-slate-400">La asamblea debe conservar al menos un punto de agenda.</p>
          </section>
          {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3"><p className="text-sm font-medium text-red-700">{error}</p></div>}
          {/* Acciones */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link href={`/votaciones/asambleas/${asamblea.id_asamblea}`} className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50">Cancelar</Link>
            <button type="submit" disabled={saving} className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50">{saving ? "Guardando..." : "Guardar cambios"}</button>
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
