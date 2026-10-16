
"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Search, Plus, AlertTriangle, Clock3, Wrench, CheckCircle2, MoreVertical, X } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type EstadoIncidencia = "Pendiente" | "En proceso" | "Resuelta";
type Prioridad = "Baja" | "Media" | "Alta";
type Categoria = "Mantenimiento" | "Seguridad" | "Limpieza" | "Servicios" | "Convivencia" | "Otro";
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
type Incidencia = {
  id: number;
  titulo: string;
  categoria: Categoria;
  ubicacion: string;
  prioridad: Prioridad;
  estado: EstadoIncidencia;
  fechaReporte: string;
  horaReporte: string;
  reportadoPor: string;
  responsable?: string;
  fechaInicio?: string;
  horaInicio?: string;
  fechaResolucion?: string;
  horaResolucion?: string;
  resolucion?: string;
};
type PosicionMenu = { top: number; right: number };
function fechaGuatemala(valor: string | null) {
  if (!valor) return null;
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return null;
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Guatemala",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    hourCycle: "h23",
  }).formatToParts(fecha);
  const obtener = (tipo: string) => partes.find((parte) => parte.type === tipo)?.value || "";
  return {
    fecha: `${obtener("day")}/${obtener("month")}/${obtener("year")}`,
    hora: `${obtener("hour").replace("24", "00")}:${obtener("minute")}`,
  };
}
function mapearIncidencia(item: IncidenciaAPI): Incidencia {
  const categorias: Record<string, Categoria> = {
    MANTENIMIENTO: "Mantenimiento",
    SEGURIDAD: "Seguridad",
    LIMPIEZA: "Limpieza",
    SERVICIOS: "Servicios",
    CONVIVENCIA: "Convivencia",
    OTRO: "Otro",
  };
  const prioridades: Record<string, Prioridad> = {
    BAJA: "Baja",
    MEDIA: "Media",
    ALTA: "Alta",
  };
  const estados: Record<string, EstadoIncidencia> = {
    PENDIENTE: "Pendiente",
    EN_PROCESO: "En proceso",
    RESUELTA: "Resuelta",
  };
  const reporte = fechaGuatemala(item.fecha_reporte);
  const inicio = fechaGuatemala(item.fecha_inicio);
  const cierre = fechaGuatemala(item.fecha_resolucion);
  return {
    id: Number(item.id_incidencia),
    titulo: item.titulo,
    categoria: categorias[item.categoria] || "Otro",
    ubicacion: item.ubicacion,
    prioridad: prioridades[item.prioridad] || "Media",
    estado: estados[item.estado] || "Pendiente",
    fechaReporte: reporte?.fecha || "-",
    horaReporte: reporte?.hora || "-",
    reportadoPor: item.reportado_por,
    responsable: item.responsable || undefined,
    fechaInicio: inicio?.fecha,
    horaInicio: inicio?.hora,
    fechaResolucion: cierre?.fecha,
    horaResolucion: cierre?.hora,
    resolucion: item.resolucion || undefined,
  };
}
export default function IncidenciasPage() {
  const [incidencias, setIncidencias] = useState<Incidencia[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [filtroPrioridad, setFiltroPrioridad] = useState("Todas");
  const [menuAbierto, setMenuAbierto] = useState<number | null>(null);
  const [posicionMenu, setPosicionMenu] = useState<PosicionMenu | null>(null);
  const [incidenciaAtencion, setIncidenciaAtencion] = useState<Incidencia | null>(null);
  const [mostrarModalAtencion, setMostrarModalAtencion] = useState(false);
  const [incidenciaResolucion, setIncidenciaResolucion] = useState<Incidencia | null>(null);
  const [mostrarModalResolucion, setMostrarModalResolucion] = useState(false);
  const [responsable, setResponsable] = useState("");
  const [errorResponsable, setErrorResponsable] = useState("");
  const [resolucion, setResolucion] = useState("");
  const [errorResolucion, setErrorResolucion] = useState("");
  const [errorOperacion, setErrorOperacion] = useState("");
  const [guardando, setGuardando] = useState(false);
  const cargarIncidencias = useCallback(async (signal?: AbortSignal) => {
    try {
      setCargando(true);
      setErrorCarga("");
      const response = await fetch(`${API_URL}/api/incidencias`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        signal,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudieron consultar las incidencias.");
      if (!Array.isArray(data)) throw new Error("La respuesta del servidor no es válida.");
      if (data.some((item) => !Number.isSafeInteger(Number(item.id_incidencia)) || !item.titulo || !item.fecha_reporte)) {
        throw new Error("Se recibieron incidencias con información inválida.");
      }
      if (!signal?.aborted) setIncidencias(data.map(mapearIncidencia));
    } catch (error) {
      if (signal?.aborted) return;
      setErrorCarga(error instanceof Error ? error.message : "Error al cargar incidencias.");
    } finally {
      if (!signal?.aborted) setCargando(false);
    }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    void cargarIncidencias(controller.signal);
    return () => controller.abort();
  }, [cargarIncidencias]);
  const incidenciasFiltradas = incidencias.filter((incidencia) => {
    const texto = busqueda.toLowerCase().trim();
    const coincideBusqueda =
      incidencia.titulo.toLowerCase().includes(texto) ||
      incidencia.categoria.toLowerCase().includes(texto) ||
      incidencia.ubicacion.toLowerCase().includes(texto) ||
      incidencia.reportadoPor.toLowerCase().includes(texto) ||
      (incidencia.responsable || "").toLowerCase().includes(texto);
    const coincideEstado = filtroEstado === "Todos" || incidencia.estado === filtroEstado;
    const coincidePrioridad = filtroPrioridad === "Todas" || incidencia.prioridad === filtroPrioridad;
    return coincideBusqueda && coincideEstado && coincidePrioridad;
  });
  const pendientes = incidencias.filter((incidencia) => incidencia.estado === "Pendiente").length;
  const enProceso = incidencias.filter((incidencia) => incidencia.estado === "En proceso").length;
  const resueltas = incidencias.filter((incidencia) => incidencia.estado === "Resuelta").length;
  const total = incidencias.length;
  const incidenciaSeleccionada = incidencias.find((incidencia) => incidencia.id === menuAbierto);
  function cerrarMenu() {
    setMenuAbierto(null);
    setPosicionMenu(null);
  }
  function abrirMenu(incidenciaId: number, event: React.MouseEvent<HTMLButtonElement>) {
    if (menuAbierto === incidenciaId) {
      cerrarMenu();
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const incidencia = incidencias.find((item) => item.id === incidenciaId);
    const altoMenu = incidencia?.estado === "Resuelta" ? 52 : 132;
    let top = rect.bottom + 6;
    if (top + altoMenu > window.innerHeight - 16) top = rect.top - altoMenu - 6;
    setPosicionMenu({ top, right: window.innerWidth - rect.right });
    setMenuAbierto(incidenciaId);
  }
  function abrirModalAtencion(incidencia: Incidencia) {
    cerrarMenu();
    setIncidenciaAtencion(incidencia);
    setResponsable(incidencia.responsable || "");
    setErrorResponsable("");
    setErrorOperacion("");
    setMostrarModalAtencion(true);
  }
  function cerrarModalAtencion() {
    if (guardando) return;
    setMostrarModalAtencion(false);
    setIncidenciaAtencion(null);
    setResponsable("");
    setErrorResponsable("");
    setErrorOperacion("");
  }
  async function confirmarAtencion() {
    if (!incidenciaAtencion || guardando) return;
    if (!responsable.trim() || responsable.trim().length > 150) {
      setErrorResponsable("Indica un responsable válido (máximo 150 caracteres).");
      return;
    }
    try {
      setGuardando(true);
      setErrorOperacion("");
      const response = await fetch(`${API_URL}/api/incidencias/${incidenciaAtencion.id}/iniciar`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ responsable: responsable.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo iniciar la atención.");
      if (!data.incidencia) throw new Error("No se recibió la incidencia actualizada.");
      setIncidencias((prev) => prev.map((item) => item.id === incidenciaAtencion.id ? mapearIncidencia(data.incidencia) : item));
      setMostrarModalAtencion(false);
      setIncidenciaAtencion(null);
      setResponsable("");
    } catch (error) {
      setErrorOperacion(error instanceof Error ? error.message : "Error al iniciar atención.");
    } finally {
      setGuardando(false);
    }
  }
  function abrirModalResolucion(incidencia: Incidencia) {
    cerrarMenu();
    setIncidenciaResolucion(incidencia);
    setResolucion("");
    setErrorResolucion("");
    setErrorOperacion("");
    setMostrarModalResolucion(true);
  }
  function cerrarModalResolucion() {
    if (guardando) return;
    setMostrarModalResolucion(false);
    setIncidenciaResolucion(null);
    setResolucion("");
    setErrorResolucion("");
    setErrorOperacion("");
  }
  async function confirmarResolucion() {
    if (!incidenciaResolucion || guardando) return;
    if (!resolucion.trim()) {
      setErrorResolucion("Describe cómo fue resuelta la incidencia.");
      return;
    }
    try {
      setGuardando(true);
      setErrorOperacion("");
      const response = await fetch(`${API_URL}/api/incidencias/${incidenciaResolucion.id}/resolver`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resolucion: resolucion.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo resolver la incidencia.");
      if (!data.incidencia) throw new Error("No se recibió la incidencia actualizada.");
      setIncidencias((prev) => prev.map((item) => item.id === incidenciaResolucion.id ? mapearIncidencia(data.incidencia) : item));
      setMostrarModalResolucion(false);
      setIncidenciaResolucion(null);
      setResolucion("");
    } catch (error) {
      setErrorOperacion(error instanceof Error ? error.message : "Error al resolver la incidencia.");
    } finally {
      setGuardando(false);
    }
  }
  return (
    <main className="space-y-6">
      {/* ENCABEZADO */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Incidencias</h1>
          <p className="mt-1 text-sm text-slate-500">Registra y da seguimiento a incidencias y trabajos de mantenimiento.</p>
        </div>
        <Link href="/incidencias/nueva" className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium !text-white transition hover:bg-slate-800">
          <Plus size={18} /> Nueva incidencia
        </Link>
      </div>
      {/* RESUMEN */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ResumenCard icon={<AlertTriangle size={20} />} titulo="Pendientes" valor={pendientes} />
        <ResumenCard icon={<Wrench size={20} />} titulo="En proceso" valor={enProceso} />
        <ResumenCard icon={<CheckCircle2 size={20} />} titulo="Resueltas" valor={resueltas} />
        <ResumenCard icon={<Clock3 size={20} />} titulo="Total registradas" valor={total} />
      </section>
      {/* ERROR */}
      {errorCarga && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorCarga}
          <button type="button" onClick={() => void cargarIncidencias()} className="ml-3 font-semibold underline">Reintentar</button>
        </div>
      )}
      {/* FILTROS */}
      <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Buscar por incidencia, categoría, ubicación o responsable..." className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-slate-400" />
        </div>
        <select value={filtroEstado} onChange={(event) => setFiltroEstado(event.target.value)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-400">
          <option value="Todos">Todos los estados</option>
          <option value="Pendiente">Pendiente</option>
          <option value="En proceso">En proceso</option>
          <option value="Resuelta">Resuelta</option>
        </select>
        <select value={filtroPrioridad} onChange={(event) => setFiltroPrioridad(event.target.value)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-400">
          <option value="Todas">Todas las prioridades</option>
          <option value="Alta">Alta</option>
          <option value="Media">Media</option>
          <option value="Baja">Baja</option>
        </select>
      </section>
      {/* TABLA */}
      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Incidencia</th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Categoría</th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Ubicación</th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Prioridad</th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Estado</th>
                <th className="w-16 px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {cargando ? (
                <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-500">Cargando incidencias...</td></tr>
              ) : errorCarga ? (
                <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-500">No se pudo cargar la información.</td></tr>
              ) : incidenciasFiltradas.map((incidencia) => (
                <tr key={incidencia.id} className="transition hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-slate-900">{incidencia.titulo}</p>
                    <p className="mt-1 text-xs text-slate-400">{incidencia.fechaReporte} · {incidencia.horaReporte}</p>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-600">{incidencia.categoria}</td>
                  <td className="px-5 py-4 text-sm text-slate-600">{incidencia.ubicacion}</td>
                  <td className="px-5 py-4"><PrioridadBadge prioridad={incidencia.prioridad} /></td>
                  <td className="px-5 py-4"><EstadoBadge estado={incidencia.estado} /></td>
                  <td className="px-5 py-4">
                    <button type="button" aria-label={`Acciones de incidencia ${incidencia.id}`} onClick={(event) => abrirMenu(incidencia.id, event)} className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100">
                      <MoreVertical size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {!cargando && !errorCarga && incidenciasFiltradas.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <AlertTriangle size={32} className="mx-auto text-slate-300" />
                    <p className="mt-3 text-sm font-medium text-slate-700">No se encontraron incidencias</p>
                    <p className="mt-1 text-xs text-slate-400">Intenta cambiar la búsqueda o los filtros.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      {/* MENÚ DE TRES PUNTOS */}
      {menuAbierto !== null && posicionMenu && incidenciaSeleccionada && (
        <>
          <button type="button" onClick={cerrarMenu} className="fixed inset-0 z-40 cursor-default" aria-label="Cerrar menú" />
          <div className="fixed z-50 w-[220px] rounded-xl border border-slate-200 bg-white py-1 shadow-xl" style={{ top: posicionMenu.top, right: posicionMenu.right }}>
            <Link href={`/incidencias/${incidenciaSeleccionada.id}`} onClick={cerrarMenu} className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Ver detalle</Link>
            {incidenciaSeleccionada.estado !== "Resuelta" && (
              <>
                <Link href={`/incidencias/${incidenciaSeleccionada.id}/editar`} onClick={cerrarMenu} className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Editar información</Link>
                <div className="my-1 border-t border-slate-100" />
                {incidenciaSeleccionada.estado === "Pendiente" && (
                  <button type="button" onClick={() => abrirModalAtencion(incidenciaSeleccionada)} className="block w-full px-4 py-2 text-left text-sm font-medium text-blue-700 hover:bg-blue-50">Iniciar atención</button>
                )}
                {incidenciaSeleccionada.estado === "En proceso" && (
                  <button type="button" onClick={() => abrirModalResolucion(incidenciaSeleccionada)} className="block w-full px-4 py-2 text-left text-sm font-medium text-emerald-700 hover:bg-emerald-50">Marcar como resuelta</button>
                )}
              </>
            )}
          </div>
        </>
      )}
      {/* MODAL INICIAR ATENCIÓN */}
      {mostrarModalAtencion && incidenciaAtencion && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="titulo-atencion" className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div>
                <h2 id="titulo-atencion" className="text-lg font-semibold text-slate-900">Iniciar atención</h2>
                <p className="mt-1 text-sm text-slate-500">Asigna quién atenderá la incidencia.</p>
              </div>
              <button type="button" onClick={cerrarModalAtencion} disabled={guardando} aria-label="Cerrar modal" className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"><X size={19} /></button>
            </div>
            <div className="space-y-5 p-6">
              <div className="rounded-xl bg-slate-50 px-4 py-3">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Incidencia</p>
                <p className="mt-1 text-sm font-medium text-slate-800">{incidenciaAtencion.titulo}</p>
                <p className="mt-1 text-xs text-slate-500">{incidenciaAtencion.ubicacion}</p>
              </div>
              <div>
                <label htmlFor="responsable-incidencia" className="mb-2 block text-sm font-medium text-slate-700">Responsable</label>
                <input id="responsable-incidencia" type="text" value={responsable} maxLength={150} disabled={guardando} onChange={(event) => { setResponsable(event.target.value); setErrorResponsable(""); setErrorOperacion(""); }} placeholder="Ej. Personal de mantenimiento" className={`w-full rounded-xl border px-4 py-2.5 text-sm text-slate-700 outline-none transition ${errorResponsable ? "border-rose-400 focus:border-rose-500" : "border-slate-200 focus:border-slate-400"}`} />
                {errorResponsable && <p className="mt-1.5 text-xs font-medium text-rose-600">{errorResponsable}</p>}
              </div>
              {errorOperacion && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorOperacion}</p>}
              <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
                <p className="text-xs text-blue-700">La incidencia cambiará de Pendiente a En proceso.</p>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 p-6">
              <button type="button" onClick={cerrarModalAtencion} disabled={guardando} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50">Cancelar</button>
              <button type="button" onClick={() => void confirmarAtencion()} disabled={guardando} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50">
                <Wrench size={17} /> {guardando ? "Registrando..." : "Iniciar atención"}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* MODAL RESOLVER */}
      {mostrarModalResolucion && incidenciaResolucion && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="titulo-resolucion" className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div>
                <h2 id="titulo-resolucion" className="text-lg font-semibold text-slate-900">Resolver incidencia</h2>
                <p className="mt-1 text-sm text-slate-500">Registra cómo fue solucionada antes de cerrarla.</p>
              </div>
              <button type="button" onClick={cerrarModalResolucion} disabled={guardando} aria-label="Cerrar modal" className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"><X size={19} /></button>
            </div>
            <div className="space-y-5 p-6">
              <div className="rounded-xl bg-slate-50 px-4 py-3">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Incidencia</p>
                <p className="mt-1 text-sm font-medium text-slate-800">{incidenciaResolucion.titulo}</p>
                <p className="mt-1 text-xs text-slate-500">{incidenciaResolucion.ubicacion}</p>
                {incidenciaResolucion.responsable && <p className="mt-2 text-xs text-slate-500">Responsable: <span className="font-medium text-slate-700">{incidenciaResolucion.responsable}</span></p>}
              </div>
              <div>
                <label htmlFor="resolucion-incidencia" className="mb-2 block text-sm font-medium text-slate-700">Resolución</label>
                <textarea id="resolucion-incidencia" value={resolucion} disabled={guardando} onChange={(event) => { setResolucion(event.target.value); setErrorResolucion(""); setErrorOperacion(""); }} rows={5} placeholder="Describe qué se realizó para solucionar la incidencia..." className={`w-full resize-none rounded-xl border px-4 py-3 text-sm text-slate-700 outline-none transition ${errorResolucion ? "border-rose-400 focus:border-rose-500" : "border-slate-200 focus:border-slate-400"}`} />
                {errorResolucion && <p className="mt-1.5 text-xs font-medium text-rose-600">{errorResolucion}</p>}
              </div>
              {errorOperacion && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorOperacion}</p>}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                <p className="text-xs text-emerald-700">La incidencia cambiará de En proceso a Resuelta y quedará en el historial.</p>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 p-6">
              <button type="button" onClick={cerrarModalResolucion} disabled={guardando} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50">Cancelar</button>
              <button type="button" onClick={() => void confirmarResolucion()} disabled={guardando} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50">
                <CheckCircle2 size={17} /> {guardando ? "Resolviendo..." : "Confirmar resolución"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
function ResumenCard({ icon, titulo, valor }: { icon: React.ReactNode; titulo: string; valor: number }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{titulo}</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{valor}</p>
        </div>
        <div className="rounded-xl bg-slate-100 p-3 text-slate-500">{icon}</div>
      </div>
    </div>
  );
}
function EstadoBadge({ estado }: { estado: EstadoIncidencia }) {
  const estilos = {
    Pendiente: "bg-amber-50 text-amber-700",
    "En proceso": "bg-blue-50 text-blue-700",
    Resuelta: "bg-emerald-50 text-emerald-700",
  };
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${estilos[estado]}`}>{estado}</span>;
}
function PrioridadBadge({ prioridad }: { prioridad: Prioridad }) {
  const estilos = {
    Alta: "bg-rose-50 text-rose-700",
    Media: "bg-amber-50 text-amber-700",
    Baja: "bg-slate-100 text-slate-600",
  };
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${estilos[prioridad]}`}>{prioridad}</span>;
}
