
"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, AlertTriangle, Tags, MapPin, Flag, CalendarDays, Clock3, User, FileText } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type Estado = "Pendiente" | "En proceso" | "Resuelta";
type IncidenciaAPI = {
  id_incidencia: number;
  titulo: string;
  descripcion: string | null;
  categoria: string;
  ubicacion: string;
  prioridad: string;
  estado: string;
  fecha_reporte: string;
  reportado_por: string;
};
const categorias = { Mantenimiento: "MANTENIMIENTO", Seguridad: "SEGURIDAD", Limpieza: "LIMPIEZA", Servicios: "SERVICIOS", Convivencia: "CONVIVENCIA", Otro: "OTRO" } as const;
const prioridades = { Baja: "BAJA", Media: "MEDIA", Alta: "ALTA" } as const;
const estados: Record<string, Estado> = { PENDIENTE: "Pendiente", EN_PROCESO: "En proceso", RESUELTA: "Resuelta" };
function fechaGT(valor: string) {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return { fecha: "", hora: "" };
  const partes = new Intl.DateTimeFormat("en-US", { timeZone: "America/Guatemala", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false, hourCycle: "h23" }).formatToParts(fecha);
  const dato = (tipo: string) => partes.find((p) => p.type === tipo)?.value || "";
  return { fecha: `${dato("year")}-${dato("month")}-${dato("day")}`, hora: `${dato("hour").replace("24", "00")}:${dato("minute")}` };
}
function fechaValida(fecha: string, hora: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !/^\d{2}:\d{2}$/.test(hora)) return false;
  const valor = `${fecha}T${hora}:00-06:00`;
  const fechaObjeto = new Date(valor);
  if (Number.isNaN(fechaObjeto.getTime()) || fechaObjeto.getTime() > Date.now()) return false;
  const normalizada = fechaGT(valor);
  return normalizada.fecha === fecha && normalizada.hora === hora;
}
export default function EditarIncidenciaPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id ?? "");
  const [incidencia, setIncidencia] = useState<IncidenciaAPI | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [errorGeneral, setErrorGeneral] = useState("");
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    titulo: "",
    categoria: "",
    ubicacion: "",
    prioridad: "Media",
    fechaReporte: "",
    horaReporte: "",
    reportadoPor: "",
    descripcion: "",
  });
  useEffect(() => {
    const controller = new AbortController();
    async function cargar() {
      try {
        setCargando(true);
        setErrorGeneral("");
        const response = await fetch(`${API_URL}/api/incidencias/${encodeURIComponent(id)}`, { credentials: "include", cache: "no-store", signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "No se pudo consultar la incidencia.");
        if (!data.id_incidencia || !data.fecha_reporte) throw new Error("Los datos de la incidencia son inválidos.");
        const fecha = fechaGT(data.fecha_reporte);
        const nombreCategoria = Object.keys(categorias).find((key) => categorias[key as keyof typeof categorias] === data.categoria) || "";
        const nombrePrioridad = Object.keys(prioridades).find((key) => prioridades[key as keyof typeof prioridades] === data.prioridad) || "Media";
        if (!controller.signal.aborted) {
          setIncidencia(data);
          setForm({
            titulo: data.titulo || "",
            categoria: nombreCategoria,
            ubicacion: data.ubicacion || "",
            prioridad: nombrePrioridad,
            fechaReporte: fecha.fecha,
            horaReporte: fecha.hora,
            reportadoPor: data.reportado_por || "",
            descripcion: data.descripcion || "",
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) setErrorGeneral(error instanceof Error ? error.message : "Error al consultar la incidencia.");
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    }
    void cargar();
    return () => controller.abort();
  }, [id]);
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
    if (!form.titulo.trim() || form.titulo.trim().length > 200) nuevosErrores.titulo = "Ingresa un título válido (máximo 200 caracteres).";
    if (!(form.categoria in categorias)) nuevosErrores.categoria = "Selecciona una categoría.";
    if (!form.ubicacion.trim() || form.ubicacion.trim().length > 200) nuevosErrores.ubicacion = "Ingresa una ubicación válida (máximo 200 caracteres).";
    if (!(form.prioridad in prioridades)) nuevosErrores.prioridad = "Selecciona una prioridad.";
    if (!fechaValida(form.fechaReporte, form.horaReporte)) nuevosErrores.fechaReporte = "La fecha y hora del reporte no son válidas o están en el futuro.";
    if (!form.reportadoPor.trim() || form.reportadoPor.trim().length > 150) nuevosErrores.reportadoPor = "Indica quién registró la incidencia (máximo 150 caracteres).";
    if (!form.descripcion.trim()) nuevosErrores.descripcion = "Describe la incidencia.";
    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  }
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!incidencia || incidencia.estado === "RESUELTA" || guardando || !validarFormulario()) return;
    try {
      setGuardando(true);
      setErrorGeneral("");
      const response = await fetch(`${API_URL}/api/incidencias/${incidencia.id_incidencia}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titulo: form.titulo.trim(),
          descripcion: form.descripcion.trim(),
          categoria: categorias[form.categoria as keyof typeof categorias],
          ubicacion: form.ubicacion.trim(),
          prioridad: prioridades[form.prioridad as keyof typeof prioridades],
          fecha_reporte: `${form.fechaReporte}T${form.horaReporte}:00-06:00`,
          reportado_por: form.reportadoPor.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo actualizar la incidencia.");
      if (!data.incidencia?.id_incidencia) throw new Error("El servidor no confirmó la actualización. Revisa el detalle antes de repetir la operación.");
      router.push(`/incidencias/${incidencia.id_incidencia}`);
      router.refresh();
    } catch (error) {
      setErrorGeneral(error instanceof Error ? error.message : "Ocurrió un error al actualizar la incidencia.");
    } finally {
      setGuardando(false);
    }
  }
  if (cargando) return <main className="mx-auto max-w-5xl py-10 text-sm text-slate-500">Cargando incidencia...</main>;
  if (!incidencia) {
    return (
      <main className="mx-auto max-w-5xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <AlertTriangle size={40} className="mx-auto text-slate-300" />
          <h1 className="mt-4 text-xl font-semibold text-slate-900">Incidencia no encontrada</h1>
          <p role="alert" className="mt-2 text-sm text-slate-500">{errorGeneral || "El registro solicitado no existe."}</p>
          <Link href="/incidencias" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800">
            <ArrowLeft size={17} /> Volver a incidencias
          </Link>
        </div>
      </main>
    );
  }
  if (incidencia.estado === "RESUELTA") {
    return (
      <main className="mx-auto max-w-5xl space-y-6">
        <Link href={`/incidencias/${incidencia.id_incidencia}`} className="inline-flex items-center gap-2 text-sm font-medium text-slate-500">
          <ArrowLeft size={18} /> Volver al detalle
        </Link>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <div className="flex gap-3">
            <AlertTriangle size={22} className="mt-0.5 shrink-0 text-amber-600" />
            <div>
              <h1 className="text-lg font-semibold text-amber-900">Esta incidencia no puede editarse</h1>
              <p className="mt-2 text-sm leading-6 text-amber-700">La incidencia ya fue resuelta y forma parte del historial.</p>
              <Link href={`/incidencias/${incidencia.id_incidencia}`} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-amber-700">Ver detalle</Link>
            </div>
          </div>
        </div>
      </main>
    );
  }
  return (
    <main className="mx-auto max-w-5xl space-y-6">
      <Link href={`/incidencias/${incidencia.id_incidencia}`} className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900">
        <ArrowLeft size={18} /> Volver al detalle
      </Link>
      {/* ENCABEZADO */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Editar incidencia</h1>
          <p className="mt-1 text-sm text-slate-500">Actualiza la información registrada.</p>
        </div>
        <EstadoBadge estado={estados[incidencia.estado] || "Pendiente"} />
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* INFORMACIÓN GENERAL */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">Información general</h2>
            <p className="mt-1 text-sm text-slate-500">Modifica los datos principales de la incidencia.</p>
          </div>
          <div className="space-y-5">
            <FormField label="Título de la incidencia" icon={<AlertTriangle size={18} />}>
              <input type="text" name="titulo" value={form.titulo} onChange={handleChange} maxLength={200} disabled={guardando} className={inputClass(!!errores.titulo)} />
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
                <input type="text" name="ubicacion" value={form.ubicacion} onChange={handleChange} maxLength={200} disabled={guardando} className={inputClass(!!errores.ubicacion)} />
                <ErrorMessage mensaje={errores.ubicacion} />
              </FormField>
            </div>
            <FormField label="Descripción" icon={<FileText size={18} />}>
              <textarea name="descripcion" value={form.descripcion} onChange={handleChange} disabled={guardando} rows={5} className={`${inputClass(!!errores.descripcion)} resize-none`} />
              <ErrorMessage mensaje={errores.descripcion} />
            </FormField>
          </div>
        </section>
        {/* CLASIFICACIÓN */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">Clasificación</h2>
            <p className="mt-1 text-sm text-slate-500">Actualiza la prioridad si la situación ha cambiado.</p>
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
            <p className="mt-1 text-sm text-slate-500">Información relacionada con el registro inicial.</p>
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
        {/* AVISO */}
        <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
          <p className="text-sm text-blue-700">Editar la información no cambiará el estado actual de la incidencia.</p>
        </div>
        {errorGeneral && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorGeneral}</p>}
        {/* BOTONES */}
        <div className="flex justify-end gap-3">
          <Link href={`/incidencias/${incidencia.id_incidencia}`} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">Cancelar</Link>
          <button type="submit" disabled={guardando} className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50">
            {guardando ? "Guardando..." : "Guardar cambios"}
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
function EstadoBadge({ estado }: { estado: Estado }) {
  const estilos = { Pendiente: "bg-amber-50 text-amber-700", "En proceso": "bg-blue-50 text-blue-700", Resuelta: "bg-emerald-50 text-emerald-700" };
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${estilos[estado]}`}>{estado}</span>;
}
function inputClass(error = false) {
  return `w-full rounded-xl border py-2.5 pl-11 pr-4 text-sm text-slate-700 outline-none transition disabled:bg-slate-100 ${error ? "border-rose-400 focus:border-rose-500" : "border-slate-200 focus:border-slate-400"}`;
}
