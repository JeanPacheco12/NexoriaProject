
"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock3, FileText, Link2, Plus, Trash2, Vote } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type VotingOption = { id: number; text: string };
type Assembly = {
  id_asamblea: number;
  titulo: string;
  estado: string;
};
function convertirFechaGT(fecha: string, hora: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !/^\d{2}:\d{2}$/.test(hora)) return null;
  const valor = `${fecha}T${hora}:00-06:00`;
  const objeto = new Date(valor);
  if (Number.isNaN(objeto.getTime())) return null;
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
  const normalizada = `${obtener("year")}-${obtener("month")}-${obtener("day")}T${obtener("hour").replace("24", "00")}:${obtener("minute")}:00-06:00`;
  return normalizada === valor ? objeto : null;
}
export default function NewVotingPage() {
  const router = useRouter();
  const siguienteId = useRef(4);
  const [form, setForm] = useState({
    title: "",
    description: "",
    assemblyId: "",
    startDate: "",
    startTime: "",
    endDate: "",
    endTime: "",
  });
  const [options, setOptions] = useState<VotingOption[]>([
    { id: 1, text: "A favor" },
    { id: 2, text: "En contra" },
    { id: 3, text: "Abstención" },
  ]);
  const [assemblies, setAssemblies] = useState<Assembly[]>([]);
  const [loadingAssemblies, setLoadingAssemblies] = useState(true);
  const [assembliesError, setAssembliesError] = useState("");
  const [dateError, setDateError] = useState("");
  const [generalError, setGeneralError] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    async function cargarAsambleas() {
      try {
        setLoadingAssemblies(true);
        setAssembliesError("");
        const response = await fetch(`${API_URL}/api/asambleas`, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "No se pudieron consultar las asambleas.");
        if (!Array.isArray(data)) throw new Error("El servidor devolvió una lista de asambleas inválida.");
        if (!controller.signal.aborted) {
          setAssemblies(data.filter((item: Assembly) => ["PROGRAMADA", "EN_CURSO"].includes(item.estado)));
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setAssembliesError(error instanceof Error ? error.message : "No se pudieron cargar las asambleas.");
        }
      } finally {
        if (!controller.signal.aborted) setLoadingAssemblies(false);
      }
    }
    void cargarAsambleas();
    return () => controller.abort();
  }, []);
  function handleChange(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setGeneralError("");
    if (["startDate", "startTime", "endDate", "endTime"].includes(name)) setDateError("");
  }
  function handleOptionChange(id: number, value: string) {
    setOptions((current) => current.map((option) => option.id === id ? { ...option, text: value } : option));
    setGeneralError("");
  }
  function addOption() {
    if (options.length >= 50) {
      setGeneralError("La votación permite como máximo 50 opciones.");
      return;
    }
    const id = siguienteId.current++;
    setOptions((current) => [...current, { id, text: "" }]);
    setGeneralError("");
  }
  function removeOption(id: number) {
    if (options.length <= 2) return;
    setOptions((current) => current.filter((option) => option.id !== id));
    setGeneralError("");
  }
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setGeneralError("");
    setDateError("");
    if (!form.title.trim() || form.title.trim().length > 200) {
      setGeneralError("Ingresa un título válido de máximo 200 caracteres.");
      return;
    }
    if (!form.description.trim() || form.description.trim().length > 10000) {
      setGeneralError("La descripción es obligatoria y debe tener un máximo de 10000 caracteres.");
      return;
    }
    const validOptions = options.map((option) => option.text.trim());
    if (validOptions.length < 2 || validOptions.length > 50 || validOptions.some((text) => !text || text.length > 250)) {
      setGeneralError("Ingresa entre 2 y 50 opciones completas, con un máximo de 250 caracteres por opción.");
      return;
    }
    if (new Set(validOptions.map((text) => text.toLocaleLowerCase("es-GT"))).size !== validOptions.length) {
      setGeneralError("No puedes registrar opciones de voto repetidas.");
      return;
    }
    const start = convertirFechaGT(form.startDate, form.startTime);
    const end = convertirFechaGT(form.endDate, form.endTime);
    if (!start || !end) {
      setDateError("Ingresa fechas y horas válidas para Guatemala.");
      return;
    }
    if (end.getTime() <= start.getTime()) {
      setDateError("La fecha y hora de cierre deben ser posteriores al inicio de la votación.");
      return;
    }
    if (form.assemblyId && !assemblies.some((item) => String(item.id_asamblea) === form.assemblyId)) {
      setGeneralError("La asamblea seleccionada no está disponible.");
      return;
    }
    try {
      setSaving(true);
      const response = await fetch(`${API_URL}/api/votaciones`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titulo: form.title.trim(),
          descripcion: form.description.trim(),
          id_asamblea: form.assemblyId ? Number(form.assemblyId) : null,
          fecha_inicio: `${form.startDate}T${form.startTime}:00-06:00`,
          fecha_cierre: `${form.endDate}T${form.endTime}:00-06:00`,
          opciones: validOptions,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo registrar la votación.");
      if (!data.votacion?.id_votacion) {
        throw new Error("No se recibió confirmación del registro. Verifica el listado antes de intentar nuevamente.");
      }
      router.push("/votaciones?tab=votaciones");
      router.refresh();
    } catch (error) {
      setGeneralError(error instanceof Error ? error.message : "Ocurrió un error al registrar la votación.");
    } finally {
      setSaving(false);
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
            <h1 className="text-2xl font-semibold text-slate-900">Nueva votación</h1>
            <p className="mt-1 text-sm text-slate-500">Crea una consulta para que los residentes puedan participar en una decisión.</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Información general */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="font-semibold text-slate-900">Información general</h2>
              <p className="mt-1 text-sm text-slate-500">Define la decisión que será sometida a votación.</p>
            </div>
            <div className="space-y-5">
              <FormField label="Título de la votación" icon={<Vote size={18} />}>
                <input type="text" name="title" value={form.title} onChange={handleChange} maxLength={200} placeholder="Ej. Instalación de cámaras adicionales" required disabled={saving} className={inputStyles} />
              </FormField>
              <FormField label="Descripción" icon={<FileText size={18} />} textarea>
                <textarea name="description" value={form.description} onChange={handleChange} maxLength={10000} placeholder="Describe la propuesta o decisión que será sometida a votación..." rows={4} required disabled={saving} className={`${inputStyles} resize-none`} />
              </FormField>
            </div>
          </section>
          {/* Asociación con asamblea */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="font-semibold text-slate-900">Asamblea asociada</h2>
              <p className="mt-1 text-sm text-slate-500">La votación puede pertenecer a una asamblea o realizarse de forma independiente.</p>
            </div>
            <FormField label="Asamblea" icon={<Link2 size={18} />}>
              <select name="assemblyId" value={form.assemblyId} onChange={handleChange} disabled={saving || loadingAssemblies} className={inputStyles}>
                <option value="">Sin asamblea asociada</option>
                {assemblies.map((assembly) => (
                  <option key={assembly.id_asamblea} value={assembly.id_asamblea}>{assembly.titulo}</option>
                ))}
              </select>
            </FormField>
            {loadingAssemblies && <p className="mt-2 text-xs text-slate-500">Cargando asambleas...</p>}
            {assembliesError && <p role="alert" className="mt-2 text-sm text-rose-600">{assembliesError}. Puedes crear una votación independiente, pero no asociarla hasta recuperar la lista.</p>}
            {!loadingAssemblies && !assembliesError && assemblies.length === 0 && <p className="mt-2 text-xs text-slate-500">No hay asambleas disponibles para asociar.</p>}
          </section>
          {/* Opciones */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="font-semibold text-slate-900">Opciones de voto</h2>
                <p className="mt-1 text-sm text-slate-500">Define las opciones que estarán disponibles para los residentes.</p>
              </div>
              <button type="button" onClick={addOption} disabled={saving || options.length >= 50} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50">
                <Plus size={17} /> Agregar opción
              </button>
            </div>
            <div className="space-y-3">
              {options.map((option, index) => (
                <div key={option.id} className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-semibold text-slate-600">{index + 1}</div>
                  <div className="relative flex-1">
                    <Vote size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input type="text" value={option.text} onChange={(event) => handleOptionChange(option.id, event.target.value)} maxLength={250} placeholder={`Opción ${index + 1}`} required disabled={saving} className={inputStyles} />
                  </div>
                  <button type="button" onClick={() => removeOption(option.id)} disabled={saving || options.length <= 2} title="Eliminar opción" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-slate-400">Una votación debe tener al menos dos opciones.</p>
          </section>
          {/* Vigencia */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="font-semibold text-slate-900">Vigencia de la votación</h2>
              <p className="mt-1 text-sm text-slate-500">Define el período durante el cual se podrán registrar votos.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-slate-700">Inicio</h3>
                <FormField label="Fecha de inicio" icon={<CalendarDays size={18} />}>
                  <input type="date" name="startDate" value={form.startDate} onChange={handleChange} required disabled={saving} className={inputStyles} />
                </FormField>
                <FormField label="Hora de inicio" icon={<Clock3 size={18} />}>
                  <input type="time" name="startTime" value={form.startTime} onChange={handleChange} required disabled={saving} className={inputStyles} />
                </FormField>
              </div>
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
            {dateError && (
              <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                <p className="text-sm font-medium text-red-700">{dateError}</p>
              </div>
            )}
          </section>
          {generalError && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3">
              <p className="text-sm font-medium text-red-700">{generalError}</p>
            </div>
          )}
          {/* Acciones */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link href="/votaciones" className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50">Cancelar</Link>
            <button type="submit" disabled={saving} className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50">
              {saving ? "Guardando..." : "Crear votación"}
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
