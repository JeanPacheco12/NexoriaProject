"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, AlertTriangle, MapPin, Tags, Flag, CalendarDays, Clock3, User, FileText, Pencil, Wrench, CheckCircle2, X, Sparkles, Loader2 } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type Estado = "Pendiente" | "En proceso" | "Resuelta";
type Prioridad = "Baja" | "Media" | "Alta";
type AnalisisIA = {
  categoria_sugerida: string;
  prioridad_sugerida: "BAJA" | "MEDIA" | "ALTA";
  justificacion: string;
  recomendaciones: string[];
};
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
  responsable: string | null;
  fecha_inicio: string | null;
  fecha_resolucion: string | null;
  resolucion: string | null;
};
const categorias: Record<string, string> = { MANTENIMIENTO: "Mantenimiento", SEGURIDAD: "Seguridad", LIMPIEZA: "Limpieza", SERVICIOS: "Servicios", CONVIVENCIA: "Convivencia", OTRO: "Otro" };
const prioridades: Record<string, Prioridad> = { BAJA: "Baja", MEDIA: "Media", ALTA: "Alta" };
const estados: Record<string, Estado> = { PENDIENTE: "Pendiente", EN_PROCESO: "En proceso", RESUELTA: "Resuelta" };
function fechaGT(valor: string | null) {
  if (!valor) return { fecha: "-", hora: "-" };
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return { fecha: "-", hora: "-" };
  const partes = new Intl.DateTimeFormat("en-US", { timeZone: "America/Guatemala", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false, hourCycle: "h23" }).formatToParts(fecha);
  const dato = (tipo: string) => partes.find((p) => p.type === tipo)?.value || "";
  return { fecha: `${dato("day")}/${dato("month")}/${dato("year")}`, hora: `${dato("hour").replace("24", "00")}:${dato("minute")}` };
}
export default function DetalleIncidenciaPage() {
  const params = useParams();
  const id = String(params.id ?? "");
  const [incidencia, setIncidencia] = useState<IncidenciaAPI | null>(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [mostrarModalAtencion, setMostrarModalAtencion] = useState(false);
  const [mostrarModalResolucion, setMostrarModalResolucion] = useState(false);
  const [responsable, setResponsable] = useState("");
  const [errorResponsable, setErrorResponsable] = useState("");
  const [resolucion, setResolucion] = useState("");
  const [errorResolucion, setErrorResolucion] = useState("");
  const [errorOperacion, setErrorOperacion] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [analisisIA, setAnalisisIA] = useState<AnalisisIA | null>(null);
  const [analizandoIA, setAnalizandoIA] = useState(false);
  const [errorIA, setErrorIA] = useState("");
  useEffect(() => {
    setAnalisisIA(null);
    setErrorIA("");
  }, [id]);
  useEffect(() => {
    const controller = new AbortController();
    async function cargar() {
      try {
        setCargando(true);
        setErrorCarga("");
        const response = await fetch(`${API_URL}/api/incidencias/${encodeURIComponent(id)}`, { credentials: "include", cache: "no-store", signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "No se pudo consultar la incidencia.");
        if (!data.id_incidencia || !data.fecha_reporte) throw new Error("Los datos de la incidencia no son válidos.");
        if (!controller.signal.aborted) setIncidencia(data);
      } catch (error) {
        if (!controller.signal.aborted) {
          setErrorCarga(error instanceof Error ? error.message : "Error al consultar la incidencia.");
          setIncidencia(null);
        }
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    }
    void cargar();
    return () => controller.abort();
  }, [id]);
  async function analizarConIA() {
    if (!incidencia || analizandoIA) return;
    setAnalizandoIA(true);
    setErrorIA("");
    setAnalisisIA(null);
    try {
      const response = await fetch(`${API_URL}/api/incidencias/${incidencia.id_incidencia}/analizar-ia`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo analizar la incidencia.");
      const analisis = data.analisis as AnalisisIA | undefined;
      if (!analisis || typeof analisis.categoria_sugerida !== "string" ||
          !["BAJA", "MEDIA", "ALTA"].includes(analisis.prioridad_sugerida) ||
          typeof analisis.justificacion !== "string" ||
          !Array.isArray(analisis.recomendaciones) ||
          !analisis.recomendaciones.every((item) => typeof item === "string")) {
        throw new Error("Vertex AI devolvió un análisis inválido.");
      }
      setAnalisisIA(analisis);
    } catch (error) {
      setErrorIA(error instanceof Error ? error.message : "Error al analizar la incidencia.");
    } finally {
      setAnalizandoIA(false);
    }
  }
  function abrirModalAtencion() {
    if (!incidencia || incidencia.estado !== "PENDIENTE") return;
    setResponsable(incidencia.responsable || "");
    setErrorResponsable("");
    setErrorOperacion("");
    setMostrarModalAtencion(true);
  }
  function cerrarModalAtencion() {
    if (guardando) return;
    setMostrarModalAtencion(false);
    setErrorResponsable("");
    setErrorOperacion("");
  }
  async function iniciarAtencion() {
    if (!incidencia || guardando || incidencia.estado !== "PENDIENTE") return;
    if (!responsable.trim() || responsable.trim().length > 150) {
      setErrorResponsable("Indica un responsable válido (máximo 150 caracteres).");
      return;
    }
    try {
      setGuardando(true);
      setErrorOperacion("");
      const response = await fetch(`${API_URL}/api/incidencias/${incidencia.id_incidencia}/iniciar`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ responsable: responsable.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo iniciar la atención.");
      if (!data.incidencia) throw new Error("No se recibió la incidencia actualizada. Revisa el detalle antes de repetir la operación.");
      setIncidencia(data.incidencia);
      setMostrarModalAtencion(false);
    } catch (error) {
      setErrorOperacion(error instanceof Error ? error.message : "Error al iniciar atención.");
    } finally {
      setGuardando(false);
    }
  }
  function abrirModalResolucion() {
    if (!incidencia || incidencia.estado !== "EN_PROCESO") return;
    setResolucion("");
    setErrorResolucion("");
    setErrorOperacion("");
    setMostrarModalResolucion(true);
  }
  function cerrarModalResolucion() {
    if (guardando) return;
    setMostrarModalResolucion(false);
    setErrorResolucion("");
    setErrorOperacion("");
  }
  async function resolverIncidencia() {
    if (!incidencia || guardando || incidencia.estado !== "EN_PROCESO") return;
    if (!resolucion.trim()) {
      setErrorResolucion("Describe cómo fue resuelta la incidencia.");
      return;
    }
    try {
      setGuardando(true);
      setErrorOperacion("");
      const response = await fetch(`${API_URL}/api/incidencias/${incidencia.id_incidencia}/resolver`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resolucion: resolucion.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo resolver la incidencia.");
      if (!data.incidencia) throw new Error("No se recibió la incidencia actualizada. Revisa el detalle antes de repetir la operación.");
      setIncidencia(data.incidencia);
      setMostrarModalResolucion(false);
    } catch (error) {
      setErrorOperacion(error instanceof Error ? error.message : "Error al resolver la incidencia.");
    } finally {
      setGuardando(false);
    }
  }
  if (cargando) return <main className="mx-auto max-w-5xl py-10 text-sm text-slate-500">Cargando detalle de incidencia...</main>;
  if (!incidencia) {
    return (
      <main className="mx-auto max-w-5xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <AlertTriangle size={40} className="mx-auto text-slate-300" />
          <h1 className="mt-4 text-xl font-semibold text-slate-900">Incidencia no encontrada</h1>
          <p role="alert" className="mt-2 text-sm text-slate-500">{errorCarga || "El registro solicitado no existe."}</p>
          <Link href="/incidencias" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800">
            <ArrowLeft size={17} /> Volver a incidencias
          </Link>
        </div>
      </main>
    );
  }
  const estado = estados[incidencia.estado] || "Pendiente";
  const prioridad = prioridades[incidencia.prioridad] || "Media";
  const reporte = fechaGT(incidencia.fecha_reporte);
  const inicio = fechaGT(incidencia.fecha_inicio);
  const cierre = fechaGT(incidencia.fecha_resolucion);
  return (
    <main className="mx-auto max-w-5xl space-y-6">
      {/* VOLVER */}
      <Link href="/incidencias" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900">
        <ArrowLeft size={18} /> Volver a incidencias
      </Link>
      {/* ENCABEZADO */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">Detalle de incidencia</h1>
            <EstadoBadge estado={estado} />
            <PrioridadBadge prioridad={prioridad} />
          </div>
          <p className="mt-2 text-sm text-slate-500">{incidencia.titulo}</p>
        </div>
        {incidencia.estado !== "RESUELTA" && (
          <div className="flex flex-wrap gap-2">
            <Link href={`/incidencias/${incidencia.id_incidencia}/editar`} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
              <Pencil size={17} /> Editar información
            </Link>
            {incidencia.estado === "PENDIENTE" && (
              <button type="button" onClick={abrirModalAtencion} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700">
                <Wrench size={17} /> Iniciar atención
              </button>
            )}
            {incidencia.estado === "EN_PROCESO" && (
              <button type="button" onClick={abrirModalResolucion} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700">
                <CheckCircle2 size={17} /> Marcar como resuelta
              </button>
            )}
          </div>
        )}
      </div>
      {/* INFORMACIÓN GENERAL */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-900">Información general</h2>
          <p className="mt-1 text-sm text-slate-500">Información registrada sobre la incidencia.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Dato icon={<AlertTriangle size={18} />} etiqueta="Incidencia" valor={incidencia.titulo} />
          <Dato icon={<Tags size={18} />} etiqueta="Categoría" valor={categorias[incidencia.categoria] || incidencia.categoria} />
          <Dato icon={<MapPin size={18} />} etiqueta="Ubicación" valor={incidencia.ubicacion} />
          <Dato icon={<Flag size={18} />} etiqueta="Prioridad" valor={prioridad} />
        </div>
        <div className="mt-6 border-t border-slate-100 pt-6">
          <div className="flex gap-3">
            <div className="mt-0.5 rounded-lg bg-slate-100 p-2 text-slate-500"><FileText size={18} /></div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Descripción</p>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">{incidencia.descripcion || "Sin descripción registrada."}</p>
            </div>
          </div>
        </div>
      </section>
      {/* ANÁLISIS CON VERTEX AI */}
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900"><Sparkles size={19} className="text-blue-600" /> Análisis inteligente con IA</h2>
          <p className="mt-1 text-sm text-slate-500">Obtén sugerencias de categoría, prioridad y acciones mediante Vertex AI.</p>
        </div>
        <button type="button" onClick={() => void analizarConIA()} disabled={analizandoIA} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
          {analizandoIA ? <Loader2 size={17} className="animate-spin" /> : <Sparkles size={17} />}
          {analizandoIA ? "Analizando..." : analisisIA ? "Analizar nuevamente" : "Analizar con IA"}
        </button>
      </div>
      {errorIA && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorIA}</p>}
      {analisisIA && (
        <div className="mt-5 space-y-5 border-t border-slate-100 pt-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Dato icon={<Tags size={18} />} etiqueta="Categoría sugerida" valor={analisisIA.categoria_sugerida} />
            <Dato icon={<Flag size={18} />} etiqueta="Prioridad sugerida" valor={prioridades[analisisIA.prioridad_sugerida]} />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Justificación</p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{analisisIA.justificacion}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Acciones recomendadas</p>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-700">
              {analisisIA.recomendaciones.map((recomendacion, index) => <li key={index}>{recomendacion}</li>)}
            </ol>
          </div>
          <p className="rounded-xl bg-slate-50 px-4 py-3 text-xs leading-5 text-slate-500">El análisis es orientativo. No modifica la categoría, prioridad ni el estado de la incidencia. El administrador debe revisar las recomendaciones antes de actuar.</p>
        </div>
      )}
    </section>
    {/* REPORTE */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-900">Registro del reporte</h2>
          <p className="mt-1 text-sm text-slate-500">Datos registrados cuando se creó la incidencia.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Dato icon={<CalendarDays size={18} />} etiqueta="Fecha del reporte" valor={reporte.fecha} />
          <Dato icon={<Clock3 size={18} />} etiqueta="Hora del reporte" valor={reporte.hora} />
          <Dato icon={<User size={18} />} etiqueta="Registrado por" valor={incidencia.reportado_por} />
        </div>
      </section>
      {/* ATENCIÓN */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-900">Atención y seguimiento</h2>
          <p className="mt-1 text-sm text-slate-500">Seguimiento del trabajo realizado sobre la incidencia.</p>
        </div>
        {incidencia.estado === "PENDIENTE" && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
            <div className="flex gap-3">
              <Clock3 size={20} className="mt-0.5 shrink-0 text-amber-600" />
              <div>
                <p className="text-sm font-semibold text-amber-800">Pendiente de atención</p>
                <p className="mt-1 text-sm text-amber-700">La incidencia todavía no tiene un responsable asignado.</p>
              </div>
            </div>
          </div>
        )}
        {incidencia.estado === "EN_PROCESO" && (
          <div className="space-y-5">
            <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-4">
              <div className="flex gap-3">
                <Wrench size={20} className="mt-0.5 shrink-0 text-blue-600" />
                <div>
                  <p className="text-sm font-semibold text-blue-800">Atención en proceso</p>
                  <p className="mt-1 text-sm text-blue-700">La incidencia ya está siendo atendida.</p>
                </div>
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Dato icon={<User size={18} />} etiqueta="Responsable" valor={incidencia.responsable || "-"} />
              <Dato icon={<CalendarDays size={18} />} etiqueta="Inicio de atención" valor={inicio.fecha} />
              <Dato icon={<Clock3 size={18} />} etiqueta="Hora de inicio" valor={inicio.hora} />
            </div>
          </div>
        )}
        {incidencia.estado === "RESUELTA" && (
          <div className="space-y-5">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4">
              <div className="flex gap-3">
                <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-sm font-semibold text-emerald-800">Incidencia resuelta</p>
                  <p className="mt-1 text-sm text-emerald-700">La incidencia fue cerrada y forma parte del historial.</p>
                </div>
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Dato icon={<User size={18} />} etiqueta="Responsable" valor={incidencia.responsable || "-"} />
              <Dato icon={<CalendarDays size={18} />} etiqueta="Inicio de atención" valor={inicio.fecha} />
              <Dato icon={<Clock3 size={18} />} etiqueta="Hora de inicio" valor={inicio.hora} />
              <Dato icon={<CalendarDays size={18} />} etiqueta="Fecha de resolución" valor={cierre.fecha} />
              <Dato icon={<Clock3 size={18} />} etiqueta="Hora de resolución" valor={cierre.hora} />
            </div>
            <div className="border-t border-slate-100 pt-5">
              <div className="flex gap-3">
                <div className="mt-0.5 rounded-lg bg-slate-100 p-2 text-slate-500"><FileText size={18} /></div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Resolución</p>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">{incidencia.resolucion || "Sin información de resolución."}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
      {/* MODAL INICIAR ATENCIÓN */}
      {mostrarModalAtencion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="titulo-atencion" className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div>
                <h2 id="titulo-atencion" className="text-lg font-semibold text-slate-900">Iniciar atención</h2>
                <p className="mt-1 text-sm text-slate-500">Asigna quién será responsable de atender la incidencia.</p>
              </div>
              <button type="button" onClick={cerrarModalAtencion} disabled={guardando} aria-label="Cerrar modal" className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 disabled:opacity-50"><X size={19} /></button>
            </div>
            <div className="space-y-5 p-6">
              <div className="rounded-xl bg-slate-50 px-4 py-3">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Incidencia</p>
                <p className="mt-1 text-sm font-medium text-slate-800">{incidencia.titulo}</p>
                <p className="mt-1 text-xs text-slate-500">{incidencia.ubicacion}</p>
              </div>
              <div>
                <label htmlFor="responsable" className="mb-2 block text-sm font-medium text-slate-700">Responsable</label>
                <input id="responsable" type="text" maxLength={150} value={responsable} disabled={guardando} onChange={(event) => { setResponsable(event.target.value); setErrorResponsable(""); setErrorOperacion(""); }} placeholder="Ej. Personal de mantenimiento" className={inputClass(!!errorResponsable)} />
                {errorResponsable && <p className="mt-1.5 text-xs font-medium text-rose-600">{errorResponsable}</p>}
              </div>
              {errorOperacion && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorOperacion}</p>}
              <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
                <p className="text-xs text-blue-700">Al iniciar la atención, el estado cambiará automáticamente de Pendiente a En proceso.</p>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 p-6">
              <button type="button" onClick={cerrarModalAtencion} disabled={guardando} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 disabled:opacity-50">Cancelar</button>
              <button type="button" onClick={() => void iniciarAtencion()} disabled={guardando} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
                <Wrench size={17} /> {guardando ? "Iniciando..." : "Iniciar atención"}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* MODAL RESOLVER */}
      {mostrarModalResolucion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="titulo-resolucion" className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div>
                <h2 id="titulo-resolucion" className="text-lg font-semibold text-slate-900">Resolver incidencia</h2>
                <p className="mt-1 text-sm text-slate-500">Registra cómo fue solucionada antes de cerrarla.</p>
              </div>
              <button type="button" onClick={cerrarModalResolucion} disabled={guardando} aria-label="Cerrar modal" className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 disabled:opacity-50"><X size={19} /></button>
            </div>
            <div className="space-y-5 p-6">
              <div className="rounded-xl bg-slate-50 px-4 py-3">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Incidencia</p>
                <p className="mt-1 text-sm font-medium text-slate-800">{incidencia.titulo}</p>
                <p className="mt-1 text-xs text-slate-500">{incidencia.ubicacion}</p>
                {incidencia.responsable && <p className="mt-2 text-xs text-slate-500">Responsable: <span className="font-medium text-slate-700">{incidencia.responsable}</span></p>}
              </div>
              <div>
                <label htmlFor="resolucion" className="mb-2 block text-sm font-medium text-slate-700">Resolución</label>
                <textarea id="resolucion" value={resolucion} disabled={guardando} onChange={(event) => { setResolucion(event.target.value); setErrorResolucion(""); setErrorOperacion(""); }} rows={5} placeholder="Describe qué se realizó para solucionar la incidencia..." className={`${inputClass(!!errorResolucion)} resize-none`} />
                {errorResolucion && <p className="mt-1.5 text-xs font-medium text-rose-600">{errorResolucion}</p>}
              </div>
              {errorOperacion && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorOperacion}</p>}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                <p className="text-xs leading-5 text-emerald-700">Al confirmar, la incidencia cambiará de En proceso a Resuelta y quedará registrada en el historial.</p>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 p-6">
              <button type="button" onClick={cerrarModalResolucion} disabled={guardando} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 disabled:opacity-50">Cancelar</button>
              <button type="button" onClick={() => void resolverIncidencia()} disabled={guardando} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50">
                <CheckCircle2 size={17} /> {guardando ? "Resolviendo..." : "Confirmar resolución"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
function Dato({ icon, etiqueta, valor }: { icon: React.ReactNode; etiqueta: string; valor: string }) {
  return (
    <div className="flex gap-3">
      <div className="mt-0.5 rounded-lg bg-slate-100 p-2 text-slate-500">{icon}</div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{etiqueta}</p>
        <p className="mt-1 text-sm font-medium text-slate-700">{valor}</p>
      </div>
    </div>
  );
}
function EstadoBadge({ estado }: { estado: Estado }) {
  const estilos = { Pendiente: "bg-amber-50 text-amber-700", "En proceso": "bg-blue-50 text-blue-700", Resuelta: "bg-emerald-50 text-emerald-700" };
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${estilos[estado]}`}>{estado}</span>;
}
function PrioridadBadge({ prioridad }: { prioridad: Prioridad }) {
  const estilos = { Alta: "bg-rose-50 text-rose-700", Media: "bg-amber-50 text-amber-700", Baja: "bg-slate-100 text-slate-600" };
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${estilos[prioridad]}`}>{prioridad}</span>;
}
function inputClass(error = false) {
  return `w-full rounded-xl border px-4 py-2.5 text-sm text-slate-700 outline-none transition disabled:bg-slate-100 ${error ? "border-rose-400 focus:border-rose-500" : "border-slate-200 focus:border-slate-400"}`;
}
