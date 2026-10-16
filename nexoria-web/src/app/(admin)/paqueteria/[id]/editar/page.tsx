
"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, User, Home, Truck, Hash, Package, FileText, CalendarDays, Clock3, ShieldCheck, AlertCircle } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type Destinatario = {
  id_residente: number;
  id_apartamento: number;
  nombre: string;
  propiedad: string;
  torre_bloque: string | null;
};
type PaqueteAPI = {
  id_paquete: number;
  id_residente: number | null;
  id_apartamento: number;
  nombre_destinatario: string;
  empresa_transporte: string;
  numero_guia: string | null;
  tipo: string;
  fecha_recepcion: string;
  recibido_por: string;
  observaciones: string | null;
  estado: "PENDIENTE" | "ENTREGADO";
};
function fechaGuatemala(valor: string) {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return { fecha: "", hora: "" };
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
    fecha: `${obtener("year")}-${obtener("month")}-${obtener("day")}`,
    hora: `${obtener("hour").replace("24", "00")}:${obtener("minute")}`,
  };
}
export default function EditarPaquetePage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id ?? "");
  const [paquete, setPaquete] = useState<PaqueteAPI | null>(null);
  const [destinatarios, setDestinatarios] = useState<Destinatario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [errorGeneral, setErrorGeneral] = useState("");
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    residente: "",
    propiedad: "",
    empresa: "",
    guia: "",
    tipo: "Paquete",
    fechaRecepcion: "",
    horaRecepcion: "",
    recibidoPor: "",
    observaciones: "",
  });
  useEffect(() => {
    const controller = new AbortController();
    async function cargarDatos() {
      try {
        setCargando(true);
        setErrorGeneral("");
        const [paqueteResponse, destinatariosResponse] = await Promise.all([
          fetch(`${API_URL}/api/paqueteria/${encodeURIComponent(id)}`, {
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }),
          fetch(`${API_URL}/api/paqueteria/destinatarios`, {
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }),
        ]);
        const detalle = await paqueteResponse.json();
        if (!paqueteResponse.ok) throw new Error(detalle.error || "No se pudo consultar el paquete.");
        const residentes = await destinatariosResponse.json();
        if (!destinatariosResponse.ok) throw new Error(residentes.error || "No se pudieron consultar los destinatarios.");
        if (!Array.isArray(residentes) || !detalle.id_paquete || !detalle.fecha_recepcion) throw new Error("Se recibieron datos inválidos.");
        const fecha = fechaGuatemala(detalle.fecha_recepcion);
        if (!controller.signal.aborted) {
          setPaquete(detalle);
          setDestinatarios(residentes.map((item) => ({
            id_residente: Number(item.id_residente),
            id_apartamento: Number(item.id_apartamento),
            nombre: String(item.nombre ?? ""),
            propiedad: String(item.propiedad ?? ""),
            torre_bloque: item.torre_bloque ?? null,
          })));
          setForm({
            residente: detalle.id_residente == null ? "" : `${detalle.id_residente}:${detalle.id_apartamento}`,
            propiedad: "",
            empresa: detalle.empresa_transporte || "",
            guia: detalle.numero_guia || "",
            tipo: detalle.tipo || "Paquete",
            fechaRecepcion: fecha.fecha,
            horaRecepcion: fecha.hora,
            recibidoPor: detalle.recibido_por || "",
            observaciones: detalle.observaciones || "",
          });
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        setErrorGeneral(error instanceof Error ? error.message : "Error al consultar el paquete.");
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    }
    void cargarDatos();
    return () => controller.abort();
  }, [id]);
  const seleccionado = destinatarios.find((item) => `${item.id_residente}:${item.id_apartamento}` === form.residente);
  const propiedadVisible = seleccionado ? `${seleccionado.propiedad}${seleccionado.torre_bloque ? ` (${seleccionado.torre_bloque})` : ""}` : "";
  const destinoAnteriorNoVigente = !!paquete && !!form.residente && !seleccionado;
  function handleChange(event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrores((prev) => {
      const nuevos = { ...prev };
      delete nuevos[name];
      if (name === "residente") delete nuevos.propiedad;
      return nuevos;
    });
    setErrorGeneral("");
  }
  function validarFormulario() {
    const nuevosErrores: Record<string, string> = {};
    if (!seleccionado) nuevosErrores.residente = "Selecciona un residente con asignación vigente.";
    if (!seleccionado) nuevosErrores.propiedad = "No se encontró una propiedad asignada al residente.";
    if (!form.empresa.trim() || form.empresa.trim().length > 100) nuevosErrores.empresa = "Ingresa una empresa válida (máximo 100 caracteres).";
    if (form.guia.length > 100) nuevosErrores.guia = "El número de guía no puede superar 100 caracteres.";
    if (!form.fechaRecepcion) nuevosErrores.fechaRecepcion = "Selecciona la fecha de recepción.";
    if (!form.horaRecepcion) nuevosErrores.horaRecepcion = "Selecciona la hora de recepción.";
    if (!form.recibidoPor.trim() || form.recibidoPor.trim().length > 150) nuevosErrores.recibidoPor = "Indica quién recibió el paquete (máximo 150 caracteres).";
    const fechaHora = `${form.fechaRecepcion}T${form.horaRecepcion}:00-06:00`;
    const fecha = new Date(fechaHora);
    if (Number.isNaN(fecha.getTime()) || fecha.getTime() > Date.now() || fechaGuatemala(fechaHora).fecha !== form.fechaRecepcion) {
      nuevosErrores.fechaRecepcion = "La fecha y hora de recepción no son válidas o están en el futuro.";
    }
    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  }
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!paquete || guardando || cargando || !validarFormulario() || !seleccionado) return;
    try {
      setGuardando(true);
      setErrorGeneral("");
      const response = await fetch(`${API_URL}/api/paqueteria/${paquete.id_paquete}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_apartamento: seleccionado.id_apartamento,
          id_residente: seleccionado.id_residente,
          nombre_destinatario: seleccionado.nombre,
          empresa_transporte: form.empresa.trim(),
          numero_guia: form.guia.trim() || null,
          tipo: form.tipo,
          fecha_recepcion: `${form.fechaRecepcion}T${form.horaRecepcion}:00-06:00`,
          recibido_por: form.recibidoPor.trim(),
          observaciones: form.observaciones.trim() || null,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo actualizar el paquete.");
      router.push(`/paqueteria/${paquete.id_paquete}`);
      router.refresh();
    } catch (error) {
      setErrorGeneral(error instanceof Error ? error.message : "Error al actualizar el paquete.");
    } finally {
      setGuardando(false);
    }
  }
  if (cargando) return <main className="mx-auto max-w-5xl py-10 text-sm text-slate-500">Cargando información del paquete...</main>;
  if (!paquete) {
    return (
      <main className="mx-auto max-w-5xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Package size={40} className="mx-auto text-slate-300" />
          <h1 className="mt-4 text-xl font-semibold text-slate-900">Paquete no encontrado</h1>
          <p role="alert" className="mt-2 text-sm text-slate-500">{errorGeneral || "El registro que intentas editar no existe."}</p>
          <Link href="/paqueteria" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800">
            <ArrowLeft size={17} /> Volver a paquetería
          </Link>
        </div>
      </main>
    );
  }
  if (paquete.estado === "ENTREGADO") {
    return (
      <main className="mx-auto max-w-5xl space-y-6">
        <Link href={`/paqueteria/${paquete.id_paquete}`} className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900">
          <ArrowLeft size={18} /> Volver al detalle
        </Link>
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600"><AlertCircle size={24} /></div>
          <h1 className="mt-4 text-xl font-semibold text-slate-900">Este paquete no puede editarse</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">El paquete ya fue entregado y forma parte del historial de entregas.</p>
          <Link href={`/paqueteria/${paquete.id_paquete}`} className="mt-6 inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800">Ver detalle</Link>
        </div>
      </main>
    );
  }
  return (
    <main className="mx-auto max-w-5xl space-y-6">
      {/* VOLVER */}
      <Link href={`/paqueteria/${paquete.id_paquete}`} className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900">
        <ArrowLeft size={18} /> Volver al detalle
      </Link>
      {/* ENCABEZADO */}
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-slate-900">Editar información</h1>
          <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">Pendiente</span>
        </div>
        <p className="mt-2 text-sm text-slate-500">Actualiza la información registrada del paquete.</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* DESTINATARIO */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">Destinatario</h2>
            <p className="mt-1 text-sm text-slate-500">Modifica el residente si el paquete fue asignado incorrectamente.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <FormField label="Residente" icon={<User size={18} />}>
              <select name="residente" value={form.residente} onChange={handleChange} disabled={guardando} className={inputClass(!!errores.residente)}>
                <option value="">Selecciona un residente</option>
                {destinoAnteriorNoVigente && <option value={form.residente} disabled>Asignación anterior no vigente: {paquete.nombre_destinatario}</option>}
                {destinatarios.map((item) => (
                  <option key={`${item.id_residente}:${item.id_apartamento}`} value={`${item.id_residente}:${item.id_apartamento}`}>
                    {item.nombre} - {item.propiedad}{item.torre_bloque ? ` (${item.torre_bloque})` : ""}
                  </option>
                ))}
              </select>
              <ErrorMessage mensaje={errores.residente} />
              {destinoAnteriorNoVigente && <p className="mt-1.5 text-xs text-amber-700">La asignación original ya no está vigente. Selecciona un destinatario actual para guardar cambios.</p>}
            </FormField>
            <FormField label="Propiedad" icon={<Home size={18} />}>
              <input type="text" value={propiedadVisible} readOnly placeholder="Se asignará automáticamente" className={`${inputClass(!!errores.propiedad)} cursor-not-allowed bg-slate-50 text-slate-500`} />
              <ErrorMessage mensaje={errores.propiedad} />
              {propiedadVisible && <p className="mt-1.5 text-xs text-slate-400">Propiedad asignada al residente seleccionado.</p>}
            </FormField>
          </div>
        </section>
        {/* INFORMACIÓN DEL PAQUETE */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">Información del paquete</h2>
            <p className="mt-1 text-sm text-slate-500">Actualiza los datos del envío si es necesario.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <FormField label="Empresa o remitente" icon={<Truck size={18} />}>
              <input type="text" name="empresa" value={form.empresa} onChange={handleChange} disabled={guardando} maxLength={100} placeholder="Ej. Cargo Expreso" className={inputClass(!!errores.empresa)} />
              <ErrorMessage mensaje={errores.empresa} />
            </FormField>
            <FormField label="Número de guía" icon={<Hash size={18} />}>
              <input type="text" name="guia" value={form.guia} onChange={handleChange} disabled={guardando} maxLength={100} placeholder="Ej. GT-458217" className={inputClass(!!errores.guia)} />
              <ErrorMessage mensaje={errores.guia} />
            </FormField>
            <FormField label="Tipo" icon={<Package size={18} />}>
              <select name="tipo" value={form.tipo} onChange={handleChange} disabled={guardando} className={inputClass()}>
                <option value="Paquete">Paquete</option>
                <option value="Sobre">Sobre</option>
                <option value="Correspondencia">Correspondencia</option>
                <option value="Otro">Otro</option>
              </select>
            </FormField>
          </div>
          <div className="mt-5">
            <FormField label="Observaciones" icon={<FileText size={18} />}>
              <textarea name="observaciones" value={form.observaciones} onChange={handleChange} disabled={guardando} rows={4} placeholder="Ej. Caja mediana, paquete frágil..." className={`${inputClass()} resize-none`} />
            </FormField>
          </div>
        </section>
        {/* RECEPCIÓN */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">Recepción</h2>
            <p className="mt-1 text-sm text-slate-500">Corrige los datos registrados durante la recepción.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            <FormField label="Fecha de recepción" icon={<CalendarDays size={18} />}>
              <input type="date" name="fechaRecepcion" value={form.fechaRecepcion} onChange={handleChange} disabled={guardando} className={inputClass(!!errores.fechaRecepcion)} />
              <ErrorMessage mensaje={errores.fechaRecepcion} />
            </FormField>
            <FormField label="Hora de recepción" icon={<Clock3 size={18} />}>
              <input type="time" name="horaRecepcion" value={form.horaRecepcion} onChange={handleChange} disabled={guardando} className={inputClass(!!errores.horaRecepcion)} />
              <ErrorMessage mensaje={errores.horaRecepcion} />
            </FormField>
            <FormField label="Recibido por" icon={<ShieldCheck size={18} />}>
              <input type="text" name="recibidoPor" value={form.recibidoPor} onChange={handleChange} disabled={guardando} maxLength={150} className={inputClass(!!errores.recibidoPor)} />
              <ErrorMessage mensaje={errores.recibidoPor} />
            </FormField>
          </div>
        </section>
        {/* AVISO */}
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-sm font-medium text-amber-800">Este paquete continúa pendiente de entrega.</p>
          <p className="mt-1 text-xs text-amber-700">La edición modifica únicamente la información del registro; no cambia su estado.</p>
        </div>
        {errorGeneral && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorGeneral}</p>}
        {/* BOTONES */}
        <div className="flex justify-end gap-3">
          <Link href={`/paqueteria/${paquete.id_paquete}`} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">Cancelar</Link>
          <button type="submit" disabled={guardando || destinatarios.length === 0} className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50">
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
function inputClass(tieneError = false) {
  return `w-full rounded-xl border py-2.5 pl-11 pr-4 text-sm text-slate-700 outline-none transition disabled:bg-slate-100 ${tieneError ? "border-rose-400 focus:border-rose-500" : "border-slate-200 focus:border-slate-400"}`;
}
