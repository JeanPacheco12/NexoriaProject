
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, User, Home, Truck, Hash, Package, FileText, CalendarDays, Clock3, ShieldCheck, Pencil, CheckCircle2, X } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type EstadoPaquete = "Pendiente" | "Entregado";
type PaqueteAPI = {
  id_paquete: number;
  nombre_destinatario: string;
  propiedad: string;
  torre_bloque: string | null;
  empresa_transporte: string;
  numero_guia: string | null;
  tipo: string;
  fecha_recepcion: string;
  recibido_por: string;
  observaciones: string | null;
  estado: "PENDIENTE" | "ENTREGADO";
  fecha_entrega: string | null;
  entregado_a: string | null;
  entregado_por: string | null;
};
type Paquete = {
  id: number;
  residente: string;
  propiedad: string;
  empresa: string;
  guia: string;
  tipo: string;
  fechaRecepcion: string;
  horaRecepcion: string;
  recibidoPor: string;
  observaciones: string;
  estado: EstadoPaquete;
  fechaEntrega?: string;
  horaEntrega?: string;
  entregadoA?: string;
  entregadoPor?: string;
};
function fechaGuatemala(valor: string | Date) {
  const fecha = valor instanceof Date ? valor : new Date(valor);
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
  const anio = obtener("year");
  const mes = obtener("month");
  const dia = obtener("day");
  return {
    iso: `${anio}-${mes}-${dia}`,
    fecha: `${dia}/${mes}/${anio}`,
    hora: `${obtener("hour").replace("24", "00")}:${obtener("minute")}`,
  };
}
function convertirPaquete(item: PaqueteAPI): Paquete {
  const recepcion = fechaGuatemala(item.fecha_recepcion);
  const entrega = item.fecha_entrega ? fechaGuatemala(item.fecha_entrega) : null;
  return {
    id: Number(item.id_paquete),
    residente: item.nombre_destinatario,
    propiedad: item.torre_bloque ? `${item.propiedad} (${item.torre_bloque})` : item.propiedad,
    empresa: item.empresa_transporte,
    guia: item.numero_guia || "",
    tipo: item.tipo || "Paquete",
    fechaRecepcion: recepcion?.fecha || "Sin fecha",
    horaRecepcion: recepcion?.hora || "",
    recibidoPor: item.recibido_por,
    observaciones: item.observaciones || "",
    estado: item.estado === "ENTREGADO" ? "Entregado" : "Pendiente",
    fechaEntrega: entrega?.fecha,
    horaEntrega: entrega?.hora,
    entregadoA: item.entregado_a || undefined,
    entregadoPor: item.entregado_por || undefined,
  };
}
export default function DetallePaquetePage() {
  const params = useParams();
  const id = String(params.id ?? "");
  const [paquete, setPaquete] = useState<Paquete | null>(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [mostrarModalEntrega, setMostrarModalEntrega] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [errorEntrega, setErrorEntrega] = useState("");
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [entrega, setEntrega] = useState({
    entregadoA: "",
    fechaEntrega: "",
    horaEntrega: "",
    entregadoPor: "",
  });
  useEffect(() => {
    const controller = new AbortController();
    async function cargarPaquete() {
      try {
        setCargando(true);
        setErrorCarga("");
        const response = await fetch(`${API_URL}/api/paqueteria/${encodeURIComponent(id)}`, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "No se pudo consultar el paquete.");
        if (!data.id_paquete || !data.fecha_recepcion) throw new Error("Los datos del paquete no son válidos.");
        if (!controller.signal.aborted) setPaquete(convertirPaquete(data));
      } catch (error) {
        if (controller.signal.aborted) return;
        setPaquete(null);
        setErrorCarga(error instanceof Error ? error.message : "Error al consultar el paquete.");
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    }
    void cargarPaquete();
    return () => controller.abort();
  }, [id]);
  const abrirModalEntrega = () => {
    if (!paquete || paquete.estado !== "Pendiente") return;
    const ahora = fechaGuatemala(new Date());
    setEntrega({
      entregadoA: paquete.residente,
      fechaEntrega: ahora?.iso || "",
      horaEntrega: ahora?.hora || "",
      entregadoPor: paquete.recibidoPor,
    });
    setErrores({});
    setErrorEntrega("");
    setMostrarModalEntrega(true);
  };
  const cerrarModalEntrega = () => {
    if (guardando) return;
    setMostrarModalEntrega(false);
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
    if (!entrega.entregadoA.trim() || entrega.entregadoA.trim().length > 150) nuevosErrores.entregadoA = "Indica quién recibió el paquete (máximo 150 caracteres).";
    if (!entrega.fechaEntrega) nuevosErrores.fechaEntrega = "Selecciona la fecha de entrega.";
    if (!entrega.horaEntrega) nuevosErrores.horaEntrega = "Selecciona la hora de entrega.";
    if (!entrega.entregadoPor.trim() || entrega.entregadoPor.trim().length > 150) nuevosErrores.entregadoPor = "Indica quién realizó la entrega (máximo 150 caracteres).";
    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };
  const confirmarEntrega = async () => {
    if (!paquete || paquete.estado !== "Pendiente" || guardando || !validarEntrega()) return;
    const fechaHora = `${entrega.fechaEntrega}T${entrega.horaEntrega}:00-06:00`;
    const fecha = new Date(fechaHora);
    if (Number.isNaN(fecha.getTime()) || fechaGuatemala(fecha)?.iso !== entrega.fechaEntrega || fecha.getTime() > Date.now()) {
      setErrorEntrega("La fecha u hora de entrega no es válida o está en el futuro.");
      return;
    }
    try {
      setGuardando(true);
      setErrorEntrega("");
      const response = await fetch(`${API_URL}/api/paqueteria/${paquete.id}/entregar`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entregado_a: entrega.entregadoA.trim(),
          entregado_por: entrega.entregadoPor.trim(),
          fecha_entrega: fecha.toISOString(),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo confirmar la entrega.");
      if (!data.paquete) throw new Error("La entrega fue procesada, pero no se recibió la confirmación del paquete actualizado.");
      setPaquete((actual) => actual ? {
        ...actual,
        estado: "Entregado",
        fechaEntrega: fechaGuatemala(data.paquete.fecha_entrega)?.fecha,
        horaEntrega: fechaGuatemala(data.paquete.fecha_entrega)?.hora,
        entregadoA: data.paquete.entregado_a,
        entregadoPor: data.paquete.entregado_por,
      } : actual);
      setMostrarModalEntrega(false);
      setErrores({});
    } catch (error) {
      setErrorEntrega(error instanceof Error ? error.message : "No se pudo registrar la entrega.");
    } finally {
      setGuardando(false);
    }
  };
  if (cargando) return <main className="mx-auto max-w-5xl py-10 text-sm text-slate-500">Cargando detalle del paquete...</main>;
  if (errorCarga || !paquete) {
    return (
      <main className="mx-auto max-w-5xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Package size={40} className="mx-auto text-slate-300" />
          <h1 className="mt-4 text-xl font-semibold text-slate-900">Paquete no encontrado</h1>
          <p role="alert" className="mt-2 text-sm text-slate-500">{errorCarga || "El registro solicitado no existe."}</p>
          <Link href="/paqueteria" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800">
            <ArrowLeft size={17} /> Volver a paquetería
          </Link>
        </div>
      </main>
    );
  }
  return (
    <main className="mx-auto max-w-5xl space-y-6">
      {/* VOLVER */}
      <Link href="/paqueteria" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900">
        <ArrowLeft size={18} /> Volver a paquetería
      </Link>
      {/* ENCABEZADO */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">Detalle del paquete</h1>
            <EstadoBadge estado={paquete.estado} />
          </div>
          <p className="mt-2 text-sm text-slate-500">{paquete.residente} · {paquete.propiedad}</p>
        </div>
        {paquete.estado === "Pendiente" && (
          <div className="flex flex-wrap gap-2">
            <Link href={`/paqueteria/${paquete.id}/editar`} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
              <Pencil size={17} /> Editar información
            </Link>
            <button type="button" onClick={abrirModalEntrega} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700">
              <CheckCircle2 size={17} /> Marcar como entregado
            </button>
          </div>
        )}
      </div>
      {/* DESTINATARIO */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-900">Destinatario</h2>
          <p className="mt-1 text-sm text-slate-500">Información del residente al que pertenece el envío.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Dato icon={<User size={18} />} etiqueta="Residente" valor={paquete.residente} />
          <Dato icon={<Home size={18} />} etiqueta="Propiedad" valor={paquete.propiedad} />
        </div>
      </section>
      {/* INFORMACIÓN DEL PAQUETE */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-900">Información del paquete</h2>
          <p className="mt-1 text-sm text-slate-500">Datos registrados al momento de recibir el envío.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Dato icon={<Truck size={18} />} etiqueta="Empresa o remitente" valor={paquete.empresa} />
          <Dato icon={<Hash size={18} />} etiqueta="Número de guía" valor={paquete.guia || "Sin número de guía"} />
          <Dato icon={<Package size={18} />} etiqueta="Tipo" valor={paquete.tipo} />
        </div>
        <div className="mt-6 border-t border-slate-100 pt-6">
          <div className="flex gap-3">
            <div className="mt-0.5 rounded-lg bg-slate-100 p-2 text-slate-500"><FileText size={18} /></div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Observaciones</p>
              <p className="mt-1 text-sm text-slate-700">{paquete.observaciones || "Sin observaciones registradas."}</p>
            </div>
          </div>
        </div>
      </section>
      {/* RECEPCIÓN */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-900">Recepción</h2>
          <p className="mt-1 text-sm text-slate-500">Información registrada cuando el paquete ingresó.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Dato icon={<CalendarDays size={18} />} etiqueta="Fecha de recepción" valor={paquete.fechaRecepcion} />
          <Dato icon={<Clock3 size={18} />} etiqueta="Hora de recepción" valor={paquete.horaRecepcion} />
          <Dato icon={<ShieldCheck size={18} />} etiqueta="Recibido por" valor={paquete.recibidoPor} />
        </div>
      </section>
      {/* ENTREGA */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-900">Estado de entrega</h2>
          <p className="mt-1 text-sm text-slate-500">Seguimiento de la entrega del paquete al residente.</p>
        </div>
        {paquete.estado === "Pendiente" ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
            <div className="flex gap-3">
              <Clock3 size={20} className="mt-0.5 shrink-0 text-amber-600" />
              <div>
                <p className="text-sm font-semibold text-amber-800">Pendiente de entrega</p>
                <p className="mt-1 text-sm text-amber-700">El paquete permanece pendiente de ser retirado por el residente.</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4">
              <div className="flex gap-3">
                <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-sm font-semibold text-emerald-800">Paquete entregado</p>
                  <p className="mt-1 text-sm text-emerald-700">El paquete ya fue entregado y forma parte del historial.</p>
                </div>
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <Dato icon={<CalendarDays size={18} />} etiqueta="Fecha de entrega" valor={paquete.fechaEntrega || "-"} />
              <Dato icon={<Clock3 size={18} />} etiqueta="Hora de entrega" valor={paquete.horaEntrega || "-"} />
              <Dato icon={<User size={18} />} etiqueta="Entregado a" valor={paquete.entregadoA || "-"} />
              <Dato icon={<ShieldCheck size={18} />} etiqueta="Entregado por" valor={paquete.entregadoPor || "-"} />
            </div>
          </div>
        )}
      </section>
      {/* MODAL DE ENTREGA */}
      {mostrarModalEntrega && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="titulo-entrega" className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div>
                <h2 id="titulo-entrega" className="text-lg font-semibold text-slate-900">Confirmar entrega</h2>
                <p className="mt-1 text-sm text-slate-500">Registra los datos de entrega antes de confirmar.</p>
              </div>
              <button type="button" onClick={cerrarModalEntrega} disabled={guardando} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50">
                <X size={19} />
              </button>
            </div>
            <div className="space-y-5 p-6">
              <div className="rounded-xl bg-slate-50 px-4 py-3">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Paquete</p>
                <p className="mt-1 text-sm font-medium text-slate-800">{paquete.residente} · {paquete.propiedad}</p>
                <p className="mt-1 text-xs text-slate-500">{paquete.empresa}{paquete.guia ? ` · ${paquete.guia}` : ""}</p>
              </div>
              <div>
                <label htmlFor="entregadoA" className="mb-2 block text-sm font-medium text-slate-700">Entregado a</label>
                <input id="entregadoA" type="text" name="entregadoA" maxLength={150} value={entrega.entregadoA} onChange={handleEntregaChange} disabled={guardando} className={inputClass(!!errores.entregadoA)} />
                <ErrorMessage mensaje={errores.entregadoA} />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="fechaEntrega" className="mb-2 block text-sm font-medium text-slate-700">Fecha</label>
                  <input id="fechaEntrega" type="date" name="fechaEntrega" value={entrega.fechaEntrega} onChange={handleEntregaChange} disabled={guardando} className={inputClass(!!errores.fechaEntrega)} />
                  <ErrorMessage mensaje={errores.fechaEntrega} />
                </div>
                <div>
                  <label htmlFor="horaEntrega" className="mb-2 block text-sm font-medium text-slate-700">Hora</label>
                  <input id="horaEntrega" type="time" name="horaEntrega" value={entrega.horaEntrega} onChange={handleEntregaChange} disabled={guardando} className={inputClass(!!errores.horaEntrega)} />
                  <ErrorMessage mensaje={errores.horaEntrega} />
                </div>
              </div>
              <div>
                <label htmlFor="entregadoPor" className="mb-2 block text-sm font-medium text-slate-700">Entregado por</label>
                <input id="entregadoPor" type="text" name="entregadoPor" maxLength={150} value={entrega.entregadoPor} onChange={handleEntregaChange} disabled={guardando} className={inputClass(!!errores.entregadoPor)} />
                <ErrorMessage mensaje={errores.entregadoPor} />
              </div>
              {errorEntrega && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorEntrega}</p>}
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                <p className="text-xs text-amber-700">Una vez confirmado, el paquete quedará registrado como entregado y pasará al historial.</p>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 p-6">
              <button type="button" onClick={cerrarModalEntrega} disabled={guardando} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50">Cancelar</button>
              <button type="button" onClick={() => void confirmarEntrega()} disabled={guardando} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50">
                <CheckCircle2 size={17} /> {guardando ? "Registrando..." : "Confirmar entrega"}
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
function EstadoBadge({ estado }: { estado: EstadoPaquete }) {
  const estilos = { Pendiente: "bg-amber-50 text-amber-700", Entregado: "bg-emerald-50 text-emerald-700" };
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${estilos[estado]}`}>{estado}</span>;
}
function ErrorMessage({ mensaje }: { mensaje?: string }) {
  if (!mensaje) return null;
  return <p className="mt-1.5 text-xs font-medium text-rose-600">{mensaje}</p>;
}
function inputClass(tieneError = false) {
  return `w-full rounded-xl border px-4 py-2.5 text-sm text-slate-700 outline-none transition disabled:bg-slate-100 ${tieneError ? "border-rose-400 focus:border-rose-500" : "border-slate-200 focus:border-slate-400"}`;
}
