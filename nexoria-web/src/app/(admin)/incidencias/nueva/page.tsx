
"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, AlertTriangle, Tags, MapPin, Flag, CalendarDays, Clock3, User, FileText } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
const categorias = {
  Mantenimiento: "MANTENIMIENTO",
  Seguridad: "SEGURIDAD",
  Limpieza: "LIMPIEZA",
  Servicios: "SERVICIOS",
  Convivencia: "CONVIVENCIA",
  Otro: "OTRO",
} as const;
const prioridades = {
  Baja: "BAJA",
  Media: "MEDIA",
  Alta: "ALTA",
} as const;
function fechaActualGuatemala() {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Guatemala",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    hourCycle: "h23",
  }).formatToParts(new Date());
  const obtener = (tipo: string) => partes.find((parte) => parte.type === tipo)?.value || "";
  return {
    fecha: `${obtener("year")}-${obtener("month")}-${obtener("day")}`,
    hora: `${obtener("hour").replace("24", "00")}:${obtener("minute")}`,
  };
}
function fechaValida(fecha: string, hora: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !/^\d{2}:\d{2}$/.test(hora)) return false;
  const fechaHora = new Date(`${fecha}T${hora}:00-06:00`);
  if (Number.isNaN(fechaHora.getTime()) || fechaHora.getTime() > Date.now()) return false;
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Guatemala",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    hourCycle: "h23",
  }).formatToParts(fechaHora);
  const obtener = (tipo: string) => partes.find((parte) => parte.type === tipo)?.value || "";
  return `${obtener("year")}-${obtener("month")}-${obtener("day")}T${obtener("hour").replace("24", "00")}:${obtener("minute")}` === `${fecha}T${hora}`;
}
export default function NuevaIncidenciaPage() {
  const router = useRouter();
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [form, setForm] = useState({
    titulo: "",
    categoria: "",
    ubicacion: "",
    prioridad: "Media",
    fechaReporte: "",
    horaReporte: "",
    reportadoPor: "Administración",
    descripcion: "",
  });
  useEffect(() => {
    const ahora = fechaActualGuatemala();
    setForm((prev) => ({ ...prev, fechaReporte: ahora.fecha, horaReporte: ahora.hora }));
  }, []);
  function handleChange(event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrores((prev) => {
      const nuevos = { ...prev };
      delete nuevos[name];
      if (name === "fechaReporte" || name === "horaReporte") {
        delete nuevos.fechaReporte;
        delete nuevos.horaReporte;
      }
      return nuevos;
    });
    setErrorGeneral("");
  }
  function validarFormulario() {
    const nuevosErrores: Record<string, string> = {};
    if (!form.titulo.trim()) nuevosErrores.titulo = "Ingresa un título para la incidencia.";
    else if (form.titulo.trim().length > 200) nuevosErrores.titulo = "El título no puede superar 200 caracteres.";
    if (!(form.categoria in categorias)) nuevosErrores.categoria = "Selecciona una categoría.";
    if (!form.ubicacion.trim()) nuevosErrores.ubicacion = "Indica dónde ocurrió la incidencia.";
    else if (form.ubicacion.trim().length > 200) nuevosErrores.ubicacion = "La ubicación no puede superar 200 caracteres.";
    if (!(form.prioridad in prioridades)) nuevosErrores.prioridad = "Selecciona una prioridad.";
    if (!form.fechaReporte) nuevosErrores.fechaReporte = "Selecciona la fecha del reporte.";
    if (!form.horaReporte) nuevosErrores.horaReporte = "Selecciona la hora del reporte.";
    if (form.fechaReporte && form.horaReporte && !fechaValida(form.fechaReporte, form.horaReporte)) {
      nuevosErrores.fechaReporte = "La fecha y hora deben ser válidas y no pueden estar en el futuro.";
    }
    if (!form.reportadoPor.trim()) nuevosErrores.reportadoPor = "Indica quién registró la incidencia.";
    else if (form.reportadoPor.trim().length > 150) nuevosErrores.reportadoPor = "Máximo 150 caracteres.";
    if (!form.descripcion.trim()) nuevosErrores.descripcion = "Describe la incidencia.";
    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  }
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (guardando || !validarFormulario()) return;
    try {
      setGuardando(true);
      setErrorGeneral("");
      const response = await fetch(`${API_URL}/api/incidencias`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titulo: form.titulo.trim(),
          categoria: categorias[form.categoria as keyof typeof categorias],
          ubicacion: form.ubicacion.trim(),
          prioridad: prioridades[form.prioridad as keyof typeof prioridades],
          fecha_reporte: `${form.fechaReporte}T${form.horaReporte}:00-06:00`,
          reportado_por: form.reportadoPor.trim(),
          descripcion: form.descripcion.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo registrar la incidencia.");
      if (!data.incidencia?.id_incidencia) throw new Error("El servidor no confirmó el registro de la incidencia. Verifica el listado antes de intentar nuevamente.");
      router.push("/incidencias");
      router.refresh();
    } catch (error) {
      setErrorGeneral(error instanceof Error ? error.message : "Ocurrió un error al registrar la incidencia.");
    } finally {
      setGuardando(false);
    }
  }
  return (
    <main className="mx-auto max-w-5xl space-y-6">
      {/* VOLVER */}
      <Link href="/incidencias" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900">
        <ArrowLeft size={18} />
        Volver a incidencias
      </Link>
      {/* ENCABEZADO */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Nueva incidencia</h1>
        <p className="mt-1 text-sm text-slate-500">Registra una situación que requiera atención o seguimiento.</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* INFORMACIÓN GENERAL */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">Información general</h2>
            <p className="mt-1 text-sm text-slate-500">Describe brevemente qué ocurrió y dónde.</p>
          </div>
          <div className="space-y-5">
            <FormField label="Título de la incidencia" icon={<AlertTriangle size={18} />}>
              <input type="text" name="titulo" value={form.titulo} onChange={handleChange} maxLength={200} disabled={guardando} placeholder="Ej. Fuga de agua en área común" className={inputClass(!!errores.titulo)} />
              <ErrorMessage mensaje={errores.titulo} />
            </FormField>
            <div className="grid gap-5 md:grid-cols-2">
              <FormField label="Categoría" icon={<Tags size={18} />}>
                <select name="categoria" value={form.categoria} onChange={handleChange} disabled={guardando} className={inputClass(!!errores.categoria)}>
                  <option value="">Selecciona una categoría</option>
                  <option value="Mantenimiento">Mantenimiento</option>
                  <option value="Seguridad">Seguridad</option>
                  <option value="Limpieza">Limpieza</option>
                  <option value="Servicios">Servicios</option>
                  <option value="Convivencia">Convivencia</option>
                  <option value="Otro">Otro</option>
                </select>
                <ErrorMessage mensaje={errores.categoria} />
              </FormField>
              <FormField label="Ubicación" icon={<MapPin size={18} />}>
                <input type="text" name="ubicacion" value={form.ubicacion} onChange={handleChange} maxLength={200} disabled={guardando} placeholder="Ej. Área verde - Sector B" className={inputClass(!!errores.ubicacion)} />
                <ErrorMessage mensaje={errores.ubicacion} />
              </FormField>
            </div>
            <FormField label="Descripción" icon={<FileText size={18} />}>
              <textarea name="descripcion" value={form.descripcion} onChange={handleChange} disabled={guardando} rows={5} placeholder="Describe lo ocurrido y cualquier información relevante..." className={`${inputClass(!!errores.descripcion)} resize-none`} />
              <ErrorMessage mensaje={errores.descripcion} />
            </FormField>
          </div>
        </section>
        {/* CLASIFICACIÓN */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">Clasificación</h2>
            <p className="mt-1 text-sm text-slate-500">Define qué tan urgente es atender la incidencia.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <FormField label="Prioridad" icon={<Flag size={18} />}>
              <select name="prioridad" value={form.prioridad} onChange={handleChange} disabled={guardando} className={inputClass(!!errores.prioridad)}>
                <option value="Baja">Baja</option>
                <option value="Media">Media</option>
                <option value="Alta">Alta</option>
              </select>
              <ErrorMessage mensaje={errores.prioridad} />
            </FormField>
          </div>
        </section>
        {/* REPORTE */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">Registro del reporte</h2>
            <p className="mt-1 text-sm text-slate-500">Registra cuándo se detectó o reportó la incidencia.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            <FormField label="Fecha" icon={<CalendarDays size={18} />}>
              <input type="date" name="fechaReporte" value={form.fechaReporte} onChange={handleChange} disabled={guardando} className={inputClass(!!errores.fechaReporte)} />
              <ErrorMessage mensaje={errores.fechaReporte} />
            </FormField>
            <FormField label="Hora" icon={<Clock3 size={18} />}>
              <input type="time" name="horaReporte" value={form.horaReporte} onChange={handleChange} disabled={guardando} className={inputClass(!!errores.horaReporte)} />
              <ErrorMessage mensaje={errores.horaReporte} />
            </FormField>
            <FormField label="Registrado por" icon={<User size={18} />}>
              <input type="text" name="reportadoPor" value={form.reportadoPor} onChange={handleChange} maxLength={150} disabled={guardando} className={inputClass(!!errores.reportadoPor)} />
              <ErrorMessage mensaje={errores.reportadoPor} />
            </FormField>
          </div>
        </section>
        {/* ESTADO */}
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-sm font-medium text-amber-800">La incidencia será registrada como Pendiente.</p>
          <p className="mt-1 text-xs text-amber-700">Posteriormente podrá asignarse un responsable e iniciar su atención.</p>
        </div>
        {errorGeneral && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{errorGeneral}</div>}
        {/* BOTONES */}
        <div className="flex justify-end gap-3">
          <Link href="/incidencias" className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">Cancelar</Link>
          <button type="submit" disabled={guardando} className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50">
            {guardando ? "Registrando..." : "Registrar incidencia"}
          </button>
        </div>
      </form>
    </main>
  );
}
function FormField({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">{label}</label>
      <div className="relative">
        <div className="pointer-events-none absolute left-3 top-[13px] z-10 text-slate-400">{icon}</div>
        {children}
      </div>
    </div>
  );
}
function ErrorMessage({ mensaje }: { mensaje?: string }) {
  if (!mensaje) return null;
  return <p className="mt-1.5 text-xs font-medium text-rose-600">{mensaje}</p>;
}
function inputClass(tieneError = false) {
  return `w-full rounded-xl border py-2.5 pl-11 pr-4 text-sm text-slate-700 outline-none transition disabled:bg-slate-100 ${tieneError ? "border-rose-400 focus:border-rose-500" : "border-slate-200 focus:border-slate-400"}`;
}
