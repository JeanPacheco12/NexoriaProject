
"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock3, FileText, Link2, Plus, Trash2, Vote } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type VotingOption = { id: number; text: string };
type Assembly = { id_asamblea: number; titulo: string; estado: string };
type Voting = { id_votacion: number; titulo: string; descripcion: string | null; id_asamblea: number | null; fecha_inicio: string; fecha_cierre: string; estado: string; estado_actual: string; participantes: number; asamblea_titulo: string | null };
type OptionAPI = { id_opcion: number; texto_opcion: string; orden: number };
function fechaGuatemala(valor: string) {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return { date: "", time: "" };
  const partes = new Intl.DateTimeFormat("en-US", { timeZone: "America/Guatemala", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false, hourCycle: "h23" }).formatToParts(fecha);
  const buscar = (tipo: string) => partes.find((parte) => parte.type === tipo)?.value || "";
  return { date: `${buscar("year")}-${buscar("month")}-${buscar("day")}`, time: `${buscar("hour").replace("24", "00")}:${buscar("minute")}` };
}
function fechaValida(date: string, time: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return false;
  const valor = `${date}T${time}:00-06:00`;
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return false;
  const normalizada = fechaGuatemala(valor);
  return normalizada.date === date && normalizada.time === time;
}
export default function EditVotingPage() {
  const router = useRouter();
  const params = useParams();
  const id = String(params.id ?? "");
  const detailUrl = `/votaciones/votaciones/${encodeURIComponent(id)}`;
  const nextOptionId = useRef(1);
  const [voting, setVoting] = useState<Voting | null>(null);
  const [assemblies, setAssemblies] = useState<Assembly[]>([]);
  const [form, setForm] = useState({ title: "", description: "", assemblyId: "", startDate: "", startTime: "", endDate: "", endTime: "" });
  const [options, setOptions] = useState<VotingOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [dateError, setDateError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    async function cargarDatos() {
      try {
        setLoading(true);
        setError("");
        const [votingResponse, assembliesResponse] = await Promise.all([
          fetch(`${API_URL}/api/votaciones/${encodeURIComponent(id)}`, { credentials: "include", cache: "no-store", signal: controller.signal }),
          fetch(`${API_URL}/api/asambleas`, { credentials: "include", cache: "no-store", signal: controller.signal }),
        ]);
        const votingData = await votingResponse.json();
        const assembliesData = await assembliesResponse.json();
        if (!votingResponse.ok) throw new Error(votingData.error || "No se pudo cargar la votación.");
        if (!assembliesResponse.ok) throw new Error(assembliesData.error || "No se pudieron cargar las asambleas.");
        if (!votingData.votacion?.id_votacion || !Array.isArray(votingData.opciones) || !Array.isArray(assembliesData)) throw new Error("El servidor devolvió información inválida.");
        if (controller.signal.aborted) return;
        const item: Voting = votingData.votacion;
        const inicio = fechaGuatemala(item.fecha_inicio);
        const cierre = fechaGuatemala(item.fecha_cierre);
        const opciones: VotingOption[] = (votingData.opciones as OptionAPI[]).map((opcion) => ({ id: opcion.id_opcion, text: opcion.texto_opcion }));
        nextOptionId.current = Math.max(0, ...opciones.map((opcion) => opcion.id)) + 1;
        setVoting(item);
        setAssemblies((assembliesData as Assembly[]).filter((asamblea) => ["PROGRAMADA", "EN_CURSO"].includes(asamblea.estado)));
        setForm({
          title: item.titulo,
          description: item.descripcion || "",
          assemblyId: item.id_asamblea === null ? "" : String(item.id_asamblea),
          startDate: inicio.date,
          startTime: inicio.time,
          endDate: cierre.date,
          endTime: cierre.time,
        });
        setOptions(opciones);
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setVoting(null);
          setError(loadError instanceof Error ? loadError.message : "No se pudo cargar la información.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void cargarDatos();
    return () => controller.abort();
  }, [id]);
  function handleChange(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError("");
    if (["startDate", "startTime", "endDate", "endTime"].includes(name)) setDateError("");
  }
  function handleOptionChange(optionId: number, value: string) {
    setOptions((current) => current.map((option) => option.id === optionId ? { ...option, text: value } : option));
    setError("");
  }
  function addOption() {
    if (options.length >= 50) return;
    const newId = nextOptionId.current++;
    setOptions((current) => [...current, { id: newId, text: "" }]);
  }
  function removeOption(optionId: number) {
    if (options.length <= 2) return;
    setOptions((current) => current.filter((option) => option.id !== optionId));
  }
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!voting || saving) return;
    setError("");
    setDateError("");
    if (!form.title.trim() || form.title.trim().length > 200) return setError("Ingresa un título válido de máximo 200 caracteres.");
    if (!form.description.trim() || form.description.trim().length > 10000) return setError("Ingresa una descripción válida de máximo 10000 caracteres.");
    if (!fechaValida(form.startDate, form.startTime) || !fechaValida(form.endDate, form.endTime)) return setDateError("Las fechas y horas ingresadas no son válidas.");
    const inicio = `${form.startDate}T${form.startTime}:00-06:00`;
    const cierre = `${form.endDate}T${form.endTime}:00-06:00`;
    if (new Date(cierre) <= new Date(inicio)) return setDateError("La fecha y hora de cierre deben ser posteriores al inicio de la votación.");
    if (new Date(inicio) <= new Date()) return setDateError("El inicio de la votación debe estar en el futuro.");
    const textos = options.map((option) => option.text.trim());
    if (textos.length < 2 || textos.length > 50 || textos.some((text) => !text || text.length > 250)) return setError("La votación debe tener entre 2 y 50 opciones completas, de máximo 250 caracteres.");
    if (new Set(textos.map((text) => text.toLocaleLowerCase("es"))).size !== textos.length) return setError("No se permiten opciones repetidas.");
    if (form.assemblyId && !assemblies.some((asamblea) => String(asamblea.id_asamblea) === form.assemblyId)) return setError("La asamblea seleccionada ya no está disponible.");
    try {
      setSaving(true);
      const response = await fetch(`${API_URL}/api/votaciones/${voting.id_votacion}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titulo: form.title.trim(),
          descripcion: form.description.trim(),
          id_asamblea: form.assemblyId ? Number(form.assemblyId) : null,
          fecha_inicio: inicio,
          fecha_cierre: cierre,
          opciones: textos,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo actualizar la votación.");
      if (!data.votacion?.id_votacion) throw new Error("El servidor no confirmó la actualización. Verifica el detalle antes de volver a guardar.");
      router.push(detailUrl);
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "No se pudo guardar la votación.");
    } finally {
      setSaving(false);
    }
  }
  if (loading) return <main className="min-h-screen bg-slate-50 p-6"><div className="mx-auto max-w-4xl text-sm text-slate-500">Cargando votación...</div></main>;
  if (!voting) return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-xl font-semibold text-slate-900">Votación no encontrada</h1>
        <p role="alert" className="mt-2 text-sm text-slate-500">{error || "No existe la votación solicitada."}</p>
        <Link href="/votaciones?tab=votaciones" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white"><ArrowLeft size={18} /> Volver a votaciones</Link>
      </div>
    </main>
  );
  const puedeEditar = voting.estado === "PROGRAMADA" && voting.estado_actual === "PROGRAMADA" && Number(voting.participantes) === 0;
  if (!puedeEditar) return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-4xl space-y-5">
        <Link href={detailUrl} className="inline-flex items-center gap-2 text-sm text-slate-600"><ArrowLeft size={18} /> Volver al detalle</Link>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <h1 className="text-lg font-semibold text-amber-900">Esta votación no puede editarse</h1>
          <p className="mt-2 text-sm text-amber-700">Solo pueden editarse las votaciones programadas que todavía no han iniciado y no tienen votos registrados.</p>
        </div>
      </div>
    </main>
  );
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Encabezado */}
        <div className="flex items-center gap-4">
          <Link href={detailUrl} className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"><ArrowLeft size={18} /></Link>
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Editar votación</h1>
            <p className="mt-1 text-sm text-slate-500">Modifica la información y configuración de la votación.</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Información general */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="font-semibold text-slate-900">Información general</h2>
              <p className="mt-1 text-sm text-slate-500">Información principal de la votación.</p>
            </div>
            <div className="space-y-5">
              <FormField label="Título de la votación" icon={<Vote size={18} />}>
                <input type="text" name="title" value={form.title} onChange={handleChange} maxLength={200} required disabled={saving} className={inputStyles} />
              </FormField>
              <FormField label="Descripción" icon={<FileText size={18} />} textarea>
                <textarea name="description" value={form.description} onChange={handleChange} maxLength={10000} rows={4} required disabled={saving} className={`${inputStyles} resize-none`} />
              </FormField>
            </div>
          </section>
          {/* Asamblea */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="font-semibold text-slate-900">Asamblea asociada</h2>
              <p className="mt-1 text-sm text-slate-500">Puedes cambiar la asamblea relacionada con esta votación.</p>
            </div>
            <FormField label="Asamblea" icon={<Link2 size={18} />}>
              <select name="assemblyId" value={form.assemblyId} onChange={handleChange} disabled={saving} className={inputStyles}>
                <option value="">Sin asamblea asociada</option>
                {assemblies.map((assembly) => (
                  <option key={assembly.id_asamblea} value={assembly.id_asamblea}>{assembly.titulo}</option>
                ))}
              </select>
            </FormField>
          </section>
          {/* Opciones */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="font-semibold text-slate-900">Opciones de voto</h2>
                <p className="mt-1 text-sm text-slate-500">Modifica o agrega opciones disponibles.</p>
              </div>
              <button type="button" onClick={addOption} disabled={saving || options.length >= 50} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"><Plus size={17} /> Agregar opción</button>
            </div>
            <div className="space-y-3">
              {options.map((option, index) => (
                <div key={option.id} className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-semibold text-slate-600">{index + 1}</div>
                  <div className="relative flex-1">
                    <Vote size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input type="text" value={option.text} onChange={(event) => handleOptionChange(option.id, event.target.value)} maxLength={250} required disabled={saving} className={inputStyles} />
                  </div>
                  <button type="button" onClick={() => removeOption(option.id)} disabled={saving || options.length <= 2} title="Eliminar opción" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"><Trash2 size={18} /></button>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-slate-400">La votación debe conservar al menos dos opciones.</p>
          </section>
          {/* Vigencia */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="font-semibold text-slate-900">Vigencia de la votación</h2>
              <p className="mt-1 text-sm text-slate-500">Modifica el período durante el cual estará disponible.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {/* Inicio */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-slate-700">Inicio</h3>
                <FormField label="Fecha de inicio" icon={<CalendarDays size={18} />}>
                  <input type="date" name="startDate" value={form.startDate} onChange={handleChange} required disabled={saving} className={inputStyles} />
                </FormField>
                <FormField label="Hora de inicio" icon={<Clock3 size={18} />}>
                  <input type="time" name="startTime" value={form.startTime} onChange={handleChange} required disabled={saving} className={inputStyles} />
                </FormField>
              </div>
              {/* Cierre */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-slate-700">Cierre</h3>
                <FormField label="Fecha de cierre" icon={<CalendarDays size={18} />}>
                  <input type="date" name="endDate" value={form.endDate} onChange={handleChange} required disabled={saving} className={inputStyles} />
                </FormField>
                <FormField label="Hora de cierre" icon={<Clock3 size={18} />}>
                  <input type="time" name="endTime" value={form.endTime} onChange={handleChange} required disabled={saving} className={inputStyles} />
                </FormField>
              </div>
            </div>
            {dateError && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3"><p className="text-sm font-medium text-red-700">{dateError}</p></div>}
          </section>
          {/* Acciones */}
          {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link href={detailUrl} className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50">Cancelar</Link>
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
