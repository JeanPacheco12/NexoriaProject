
"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Search, Plus, Package, Clock3, CheckCircle2, CalendarDays, MoreVertical, X } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type EstadoPaquete = "Pendiente" | "Entregado";
type PaqueteAPI = {
  id_paquete: number;
  id_apartamento: number;
  id_residente: number | null;
  nombre_destinatario: string;
  propiedad: string;
  torre_bloque: string | null;
  empresa_transporte: string;
  numero_guia: string | null;
  fecha_recepcion: string;
  recibido_por: string;
  estado: "PENDIENTE" | "ENTREGADO";
  fecha_entrega: string | null;
  entregado_a: string | null;
  entregado_por: string | null;
  observaciones: string | null;
};
type Paquete = {
  id: number;
  residente: string;
  propiedad: string;
  empresa: string;
  guia: string;
  fechaRecepcion: string;
  horaRecepcion: string;
  recibidoPor: string;
  estado: EstadoPaquete;
  fechaEntrega?: string;
  horaEntrega?: string;
  entregadoA?: string;
  entregadoPor?: string;
};
type PosicionMenu = {
  top: number;
  right: number;
};
const zonaHoraria = "America/Guatemala";
function partesFecha(valor: string | Date) {
  const fecha = typeof valor === "string" ? new Date(valor) : valor;
  if (Number.isNaN(fecha.getTime())) return null;
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: zonaHoraria,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    hourCycle: "h23",
  }).formatToParts(fecha);
  const obtener = (tipo: string) => partes.find((parte) => parte.type === tipo)?.value || "";
  const anio = obtener("year");
  const mes = obtener("month");
  const dia = obtener("day");
  const hora = obtener("hour").replace("24", "00");
  const minuto = obtener("minute");
  return {
    fechaISO: `${anio}-${mes}-${dia}`,
    fecha: `${dia}/${mes}/${anio}`,
    hora: `${hora}:${minuto}`,
  };
}
function mapearPaquete(item: PaqueteAPI): Paquete {
  const recepcion = partesFecha(item.fecha_recepcion);
  const entrega = item.fecha_entrega ? partesFecha(item.fecha_entrega) : null;
  return {
    id: Number(item.id_paquete),
    residente: item.nombre_destinatario,
    propiedad: item.torre_bloque ? `${item.propiedad} (${item.torre_bloque})` : item.propiedad,
    empresa: item.empresa_transporte,
    guia: item.numero_guia || "",
    fechaRecepcion: recepcion?.fecha || "Sin fecha",
    horaRecepcion: recepcion?.hora || "",
    recibidoPor: item.recibido_por,
    estado: item.estado === "ENTREGADO" ? "Entregado" : "Pendiente",
    fechaEntrega: entrega?.fecha,
    horaEntrega: entrega?.hora,
    entregadoA: item.entregado_a || undefined,
    entregadoPor: item.entregado_por || undefined,
  };
}
export default function PaqueteriaPage() {
  const [paquetes, setPaquetes] = useState<Paquete[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [errorEntrega, setErrorEntrega] = useState("");
  const [guardandoEntrega, setGuardandoEntrega] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [menuAbierto, setMenuAbierto] = useState<number | null>(null);
  const [posicionMenu, setPosicionMenu] = useState<PosicionMenu | null>(null);
  const [paqueteEntrega, setPaqueteEntrega] = useState<Paquete | null>(null);
  const [mostrarModalEntrega, setMostrarModalEntrega] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [entrega, setEntrega] = useState({
    entregadoA: "",
    fechaEntrega: "",
    horaEntrega: "",
    entregadoPor: "",
  });
  const cargarPaquetes = useCallback(async (signal?: AbortSignal) => {
    try {
      setCargando(true);
      setErrorCarga("");
      const response = await fetch(`${API_URL}/api/paqueteria`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        signal,
      });
      if (!response.ok) throw new Error("No se pudieron consultar los paquetes.");
      const data: PaqueteAPI[] = await response.json();
      if (!Array.isArray(data)) throw new Error("La respuesta de paquetería no es válida.");
      if (data.some((item) => !Number.isSafeInteger(Number(item.id_paquete)) || Number(item.id_paquete) <= 0 || !item.nombre_destinatario || !item.fecha_recepcion)) {
        throw new Error("Los datos recibidos de paquetería no son válidos.");
      }
      if (!signal?.aborted) setPaquetes(data.map(mapearPaquete));
    } catch (error) {
      if (signal?.aborted) return;
      setErrorCarga(error instanceof Error ? error.message : "Error al consultar paquetes.");
    } finally {
      if (!signal?.aborted) setCargando(false);
    }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    void cargarPaquetes(controller.signal);
    return () => controller.abort();
  }, [cargarPaquetes]);
  const paquetesFiltrados = paquetes.filter((paquete) => {
    const texto = busqueda.toLowerCase().trim();
    const coincideBusqueda =
      paquete.residente.toLowerCase().includes(texto) ||
      paquete.propiedad.toLowerCase().includes(texto) ||
      paquete.guia.toLowerCase().includes(texto) ||
      paquete.empresa.toLowerCase().includes(texto);
    const coincideEstado = filtroEstado === "Todos" || paquete.estado === filtroEstado;
    return coincideBusqueda && coincideEstado;
  });
  const hoy = partesFecha(new Date())?.fecha || "";
  const pendientes = paquetes.filter((paquete) => paquete.estado === "Pendiente").length;
  const recibidosHoy = paquetes.filter((paquete) => paquete.fechaRecepcion === hoy).length;
  const entregadosHoy = paquetes.filter((paquete) => paquete.estado === "Entregado" && paquete.fechaEntrega === hoy).length;
  const total = paquetes.length;
  const paqueteSeleccionado = paquetes.find((paquete) => paquete.id === menuAbierto);
  const abrirMenu = (paqueteId: number, event: React.MouseEvent<HTMLButtonElement>) => {
    if (menuAbierto === paqueteId) {
      cerrarMenu();
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const paquete = paquetes.find((item) => item.id === paqueteId);
    const altoMenu = paquete?.estado === "Pendiente" ? 132 : 52;
    let top = rect.bottom + 6;
    if (top + altoMenu > window.innerHeight - 16) top = rect.top - altoMenu - 6;
    setPosicionMenu({ top, right: window.innerWidth - rect.right });
    setMenuAbierto(paqueteId);
  };
  const cerrarMenu = () => {
    setMenuAbierto(null);
    setPosicionMenu(null);
  };
  const abrirModalEntrega = (paquete: Paquete) => {
    const ahora = partesFecha(new Date());
    setPaqueteEntrega(paquete);
    setEntrega({
      entregadoA: paquete.residente,
      fechaEntrega: ahora?.fechaISO || "",
      horaEntrega: ahora?.hora || "",
      entregadoPor: paquete.recibidoPor || "",
    });
    setErrores({});
    setErrorEntrega("");
    setMostrarModalEntrega(true);
    cerrarMenu();
  };
  const cerrarModalEntrega = () => {
    if (guardandoEntrega) return;
    setMostrarModalEntrega(false);
    setPaqueteEntrega(null);
    setErrores({});
    setErrorEntrega("");
  };
  const handleEntregaChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setEntrega((prev) => ({ ...prev, [name]: value }));
    setErrores((prev) => {
      const nuevos = { ...prev };
      delete nuevos[name];
      return nuevos;
    });
    setErrorEntrega("");
  };
  const validarEntrega = () => {
    const nuevosErrores: Record<string, string> = {};
    if (!entrega.entregadoA.trim()) nuevosErrores.entregadoA = "Indica quién recibió el paquete.";
    if (!entrega.fechaEntrega) nuevosErrores.fechaEntrega = "Selecciona la fecha de entrega.";
    if (!entrega.horaEntrega) nuevosErrores.horaEntrega = "Selecciona la hora de entrega.";
    if (!entrega.entregadoPor.trim()) nuevosErrores.entregadoPor = "Indica quién realizó la entrega.";
    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };
  const confirmarEntrega = async () => {
    if (!paqueteEntrega || guardandoEntrega || !validarEntrega()) return;
    const fechaHora = `${entrega.fechaEntrega}T${entrega.horaEntrega}:00-06:00`;
    if (Number.isNaN(new Date(fechaHora).getTime()) || partesFecha(fechaHora)?.fechaISO !== entrega.fechaEntrega) {
      setErrorEntrega("La fecha u hora de entrega no es válida.");
      return;
    }
    if (new Date(fechaHora).getTime() > Date.now()) {
      setErrorEntrega("La entrega no puede tener una fecha futura.");
      return;
    }
    try {
      setGuardandoEntrega(true);
      setErrorEntrega("");
      const response = await fetch(`${API_URL}/api/paqueteria/${paqueteEntrega.id}/entregar`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entregado_a: entrega.entregadoA.trim(),
          entregado_por: entrega.entregadoPor.trim(),
          fecha_entrega: new Date(fechaHora).toISOString(),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo confirmar la entrega.");
      if (!data.paquete) throw new Error("El servidor no devolvió el paquete actualizado. Recarga la lista antes de intentar otra vez.");
      setPaquetes((prev) => prev.map((paquete) => paquete.id === paqueteEntrega.id ? mapearPaquete({ ...data.paquete, propiedad: paquete.propiedad, torre_bloque: null }) : paquete));
      setMostrarModalEntrega(false);
      setPaqueteEntrega(null);
      setErrores({});
    } catch (error) {
      setErrorEntrega(error instanceof Error ? error.message : "Error al registrar la entrega.");
    } finally {
      setGuardandoEntrega(false);
    }
  };
  return (
    <main className="space-y-6">
      {/* ENCABEZADO */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Paquetería</h1>
          <p className="mt-1 text-sm text-slate-500">Controla la recepción y entrega de paquetes y correspondencia.</p>
        </div>
        <Link href="/paqueteria/nuevo" className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium !text-white transition hover:bg-slate-800">
          <Plus size={18} />
          Registrar paquete
        </Link>
      </div>
      {/* RESUMEN */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ResumenCard icon={<Clock3 size={20} />} titulo="Pendientes" valor={pendientes} />
        <ResumenCard icon={<Package size={20} />} titulo="Recibidos hoy" valor={recibidosHoy} />
        <ResumenCard icon={<CheckCircle2 size={20} />} titulo="Entregados hoy" valor={entregadosHoy} />
        <ResumenCard icon={<CalendarDays size={20} />} titulo="Total registrados" valor={total} />
      </section>
      {/* ERRORES Y CARGA */}
      {errorCarga && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorCarga}
          <button type="button" onClick={() => void cargarPaquetes()} className="ml-3 font-semibold underline">Reintentar</button>
        </div>
      )}
      {/* BÚSQUEDA */}
      <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Buscar por residente, propiedad, empresa o guía..." className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-slate-400" />
        </div>
        <select value={filtroEstado} onChange={(event) => setFiltroEstado(event.target.value)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-400">
          <option value="Todos">Todos los estados</option>
          <option value="Pendiente">Pendientes</option>
          <option value="Entregado">Entregados</option>
        </select>
      </section>
      {/* TABLA */}
      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Residente</th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Propiedad</th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Empresa</th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Recibido</th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Estado</th>
                <th className="w-16 px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {cargando ? (
                <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-500">Cargando paquetes...</td></tr>
              ) : errorCarga ? (
                <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-500">No se pudo cargar la información.</td></tr>
              ) : paquetesFiltrados.map((paquete) => (
                <tr key={paquete.id} className="transition hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-slate-900">{paquete.residente}</p>
                    <p className="mt-1 text-xs text-slate-400">Guía: {paquete.guia || "Sin guía"}</p>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-600">{paquete.propiedad}</td>
                  <td className="px-5 py-4 text-sm text-slate-600">{paquete.empresa}</td>
                  <td className="px-5 py-4">
                    <p className="text-sm text-slate-700">{paquete.fechaRecepcion}</p>
                    <p className="mt-1 text-xs text-slate-400">{paquete.horaRecepcion}</p>
                  </td>
                  <td className="px-5 py-4"><EstadoBadge estado={paquete.estado} /></td>
                  <td className="px-5 py-4">
                    <button type="button" aria-label={`Acciones del paquete ${paquete.id}`} onClick={(event) => abrirMenu(paquete.id, event)} className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100">
                      <MoreVertical size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {!cargando && !errorCarga && paquetesFiltrados.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <Package size={32} className="mx-auto text-slate-300" />
                    <p className="mt-3 text-sm font-medium text-slate-700">No se encontraron paquetes</p>
                    <p className="mt-1 text-xs text-slate-400">Intenta cambiar la búsqueda o los filtros.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      {/* MENÚ DE ACCIONES */}
      {menuAbierto !== null && posicionMenu && paqueteSeleccionado && (
        <>
          <button type="button" onClick={cerrarMenu} className="fixed inset-0 z-40 cursor-default" aria-label="Cerrar menú" />
          <div className="fixed z-50 w-[220px] rounded-xl border border-slate-200 bg-white py-1 shadow-xl" style={{ top: posicionMenu.top, right: posicionMenu.right }}>
            <Link href={`/paqueteria/${paqueteSeleccionado.id}`} onClick={cerrarMenu} className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Ver detalle</Link>
            {paqueteSeleccionado.estado === "Pendiente" && (
              <>
                <Link href={`/paqueteria/${paqueteSeleccionado.id}/editar`} onClick={cerrarMenu} className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Editar información</Link>
                <div className="my-1 border-t border-slate-100" />
                <button type="button" onClick={() => abrirModalEntrega(paqueteSeleccionado)} className="block w-full px-4 py-2 text-left text-sm font-medium text-emerald-700 hover:bg-emerald-50">Marcar como entregado</button>
              </>
            )}
          </div>
        </>
      )}
      {/* MODAL DE ENTREGA */}
      {mostrarModalEntrega && paqueteEntrega && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="titulo-entrega" className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div>
                <h2 id="titulo-entrega" className="text-lg font-semibold text-slate-900">Confirmar entrega</h2>
                <p className="mt-1 text-sm text-slate-500">Registra los datos de entrega antes de confirmar.</p>
              </div>
              <button type="button" onClick={cerrarModalEntrega} disabled={guardandoEntrega} aria-label="Cerrar modal" className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50">
                <X size={19} />
              </button>
            </div>
            <div className="space-y-5 p-6">
              <div className="rounded-xl bg-slate-50 px-4 py-3">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Paquete</p>
                <p className="mt-1 text-sm font-medium text-slate-800">{paqueteEntrega.residente} · {paqueteEntrega.propiedad}</p>
                <p className="mt-1 text-xs text-slate-500">{paqueteEntrega.empresa}{paqueteEntrega.guia ? ` · ${paqueteEntrega.guia}` : ""}</p>
              </div>
              <div>
                <label htmlFor="entregadoA" className="mb-2 block text-sm font-medium text-slate-700">Entregado a</label>
                <input id="entregadoA" type="text" name="entregadoA" maxLength={150} value={entrega.entregadoA} onChange={handleEntregaChange} disabled={guardandoEntrega} className={inputClass(!!errores.entregadoA)} />
                <ErrorMessage mensaje={errores.entregadoA} />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="fechaEntrega" className="mb-2 block text-sm font-medium text-slate-700">Fecha</label>
                  <input id="fechaEntrega" type="date" name="fechaEntrega" value={entrega.fechaEntrega} onChange={handleEntregaChange} disabled={guardandoEntrega} className={inputClass(!!errores.fechaEntrega)} />
                  <ErrorMessage mensaje={errores.fechaEntrega} />
                </div>
                <div>
                  <label htmlFor="horaEntrega" className="mb-2 block text-sm font-medium text-slate-700">Hora</label>
                  <input id="horaEntrega" type="time" name="horaEntrega" value={entrega.horaEntrega} onChange={handleEntregaChange} disabled={guardandoEntrega} className={inputClass(!!errores.horaEntrega)} />
                  <ErrorMessage mensaje={errores.horaEntrega} />
                </div>
              </div>
              <div>
                <label htmlFor="entregadoPor" className="mb-2 block text-sm font-medium text-slate-700">Entregado por</label>
                <input id="entregadoPor" type="text" name="entregadoPor" maxLength={150} value={entrega.entregadoPor} onChange={handleEntregaChange} disabled={guardandoEntrega} className={inputClass(!!errores.entregadoPor)} />
                <ErrorMessage mensaje={errores.entregadoPor} />
              </div>
              {errorEntrega && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorEntrega}</p>}
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                <p className="text-xs text-amber-700">Una vez confirmado, el paquete quedará registrado como entregado y pasará al historial.</p>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 p-6">
              <button type="button" onClick={cerrarModalEntrega} disabled={guardandoEntrega} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50">Cancelar</button>
              <button type="button" onClick={() => void confirmarEntrega()} disabled={guardandoEntrega} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50">
                <CheckCircle2 size={17} />
                {guardandoEntrega ? "Registrando..." : "Confirmar entrega"}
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
function EstadoBadge({ estado }: { estado: EstadoPaquete }) {
  const estilos = {
    Pendiente: "bg-amber-50 text-amber-700",
    Entregado: "bg-emerald-50 text-emerald-700",
  };
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${estilos[estado]}`}>{estado}</span>;
}
function ErrorMessage({ mensaje }: { mensaje?: string }) {
  if (!mensaje) return null;
  return <p className="mt-1.5 text-xs font-medium text-rose-600">{mensaje}</p>;
}
function inputClass(tieneError = false) {
  return `w-full rounded-xl border px-4 py-2.5 text-sm text-slate-700 outline-none transition disabled:bg-slate-100 ${tieneError ? "border-rose-400 focus:border-rose-500" : "border-slate-200 focus:border-slate-400"}`;
}
