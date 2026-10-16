
"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, User, Home, Truck, Hash, Package, FileText, CalendarDays, Clock3, ShieldCheck } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type Destinatario = {
  id_residente: number;
  id_apartamento: number;
  nombre: string;
  propiedad: string;
  torre_bloque: string | null;
};
function fechaGuatemala() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Guatemala",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    hourCycle: "h23",
  }).formatToParts(new Date());
  const valor = (type: string) => parts.find((item) => item.type === type)?.value || "";
  return {
    fecha: `${valor("year")}-${valor("month")}-${valor("day")}`,
    hora: `${valor("hour").replace("24", "00")}:${valor("minute")}`,
  };
}
export default function NuevoPaquetePage() {
  const router = useRouter();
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
    const actual = fechaGuatemala();
    setForm((prev) => ({ ...prev, fechaRecepcion: actual.fecha, horaRecepcion: actual.hora }));
    const controller = new AbortController();
    async function cargarDestinatarios() {
      try {
        setCargando(true);
        const response = await fetch(`${API_URL}/api/paqueteria/destinatarios`, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("No se pudieron consultar los residentes.");
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error("La respuesta de residentes no es válida.");
        const items: Destinatario[] = data.map((item) => ({
          id_residente: Number(item.id_residente),
          id_apartamento: Number(item.id_apartamento),
          nombre: String(item.nombre ?? ""),
          propiedad: String(item.propiedad ?? ""),
          torre_bloque: item.torre_bloque ?? null,
        }));
        if (items.some((item) => !Number.isSafeInteger(item.id_residente) || !Number.isSafeInteger(item.id_apartamento) || !item.nombre || !item.propiedad)) {
          throw new Error("Se recibieron residentes con información inválida.");
        }
        if (!controller.signal.aborted) setDestinatarios(items);
      } catch (error) {
        if (!controller.signal.aborted) {
          setErrorGeneral(error instanceof Error ? error.message : "Error al cargar los residentes.");
        }
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    }
    void cargarDestinatarios();
    return () => controller.abort();
  }, []);
  const seleccionado = destinatarios.find((item) => `${item.id_residente}:${item.id_apartamento}` === form.residente);
  const propiedadVisible = seleccionado ? `${seleccionado.propiedad}${seleccionado.torre_bloque ? ` (${seleccionado.torre_bloque})` : ""}` : "";
  function handleChange(event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "residente" ? { propiedad: destinatarios.find((item) => `${item.id_residente}:${item.id_apartamento}` === value)?.propiedad || "" } : {}),
    }));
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
    if (!seleccionado) nuevosErrores.residente = "Selecciona un residente válido.";
    if (!seleccionado) nuevosErrores.propiedad = "No se encontró una propiedad asignada al residente.";
    if (!form.empresa.trim()) nuevosErrores.empresa = "Ingresa la empresa o remitente.";
    if (form.empresa.trim().length > 100) nuevosErrores.empresa = "Máximo 100 caracteres.";
    if (form.guia.length > 100) nuevosErrores.guia = "Máximo 100 caracteres.";
    if (!form.fechaRecepcion) nuevosErrores.fechaRecepcion = "Selecciona la fecha de recepción.";
    if (!form.horaRecepcion) nuevosErrores.horaRecepcion = "Selecciona la hora de recepción.";
    if (!form.recibidoPor.trim()) nuevosErrores.recibidoPor = "Indica quién recibió el paquete.";
    if (form.recibidoPor.trim().length > 150) nuevosErrores.recibidoPor = "Máximo 150 caracteres.";
    const fechaHora = `${form.fechaRecepcion}T${form.horaRecepcion}:00-06:00`;
    const fecha = new Date(fechaHora);
    if (Number.isNaN(fecha.getTime()) || fecha.getTime() > Date.now()) {
      nuevosErrores.fechaRecepcion = "La fecha y hora no pueden ser inválidas ni futuras.";
    }
    const fechaReconstruida = !Number.isNaN(fecha.getTime()) ? new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Guatemala",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(fecha) : "";
    if (fechaReconstruida !== form.fechaRecepcion) {
      nuevosErrores.fechaRecepcion = "Selecciona una fecha válida.";
    }
    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  }
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (guardando || cargando || !validarFormulario() || !seleccionado) return;
    try {
      setGuardando(true);
      setErrorGeneral("");
      const response = await fetch(`${API_URL}/api/paqueteria`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_apartamento: seleccionado.id_apartamento,
          id_residente: seleccionado.id_residente,
          nombre_destinatario: seleccionado.nombre,
          empresa_transporte: form.empresa.trim(),
          numero_guia: form.guia.trim() || null,
          recibido_por: form.recibidoPor.trim(),
          observaciones: form.observaciones.trim() || null,
          tipo: form.tipo,
          fecha_recepcion: `${form.fechaRecepcion}T${form.horaRecepcion}:00-06:00`,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo registrar el paquete.");
      router.push("/paqueteria");
      router.refresh();
    } catch (error) {
      setErrorGeneral(error instanceof Error ? error.message : "Error al registrar el paquete.");
    } finally {
      setGuardando(false);
    }
  }
  return (
    <main className="mx-auto max-w-5xl space-y-6">
      {/* VOLVER */}
      <Link href="/paqueteria" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900">
        <ArrowLeft size={18} />
        Volver a paquetería
      </Link>
      {/* ENCABEZADO */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Registrar paquete</h1>
        <p className="mt-1 text-sm text-slate-500">Registra un paquete o correspondencia recibida para un residente.</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* DESTINATARIO */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">Destinatario</h2>
            <p className="mt-1 text-sm text-slate-500">Selecciona al residente que recibirá el paquete.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <FormField label="Residente" icon={<User size={18} />}>
              <select name="residente" value={form.residente} onChange={handleChange} disabled={cargando || guardando} className={inputClass(!!errores.residente)}>
                <option value="">{cargando ? "Cargando residentes..." : "Selecciona un residente"}</option>
                {destinatarios.map((item) => (
                  <option key={`${item.id_residente}:${item.id_apartamento}`} value={`${item.id_residente}:${item.id_apartamento}`}>
                    {item.nombre} - {item.propiedad}{item.torre_bloque ? ` (${item.torre_bloque})` : ""}
                  </option>
                ))}
              </select>
              <ErrorMessage mensaje={errores.residente} />
              {!cargando && destinatarios.length === 0 && !errorGeneral && <p className="mt-1.5 text-xs text-amber-700">No hay residentes con propiedades asignadas actualmente.</p>}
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
            <p className="mt-1 text-sm text-slate-500">Registra los datos disponibles del envío.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <FormField label="Empresa o remitente" icon={<Truck size={18} />}>
              <input type="text" name="empresa" value={form.empresa} onChange={handleChange} maxLength={100} disabled={guardando} placeholder="Ej. Cargo Expreso" className={inputClass(!!errores.empresa)} />
              <ErrorMessage mensaje={errores.empresa} />
            </FormField>
            <FormField label="Número de guía" icon={<Hash size={18} />}>
              <input type="text" name="guia" value={form.guia} onChange={handleChange} maxLength={100} disabled={guardando} placeholder="Ej. GT-458217" className={inputClass(!!errores.guia)} />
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
            <p className="mt-1 text-sm text-slate-500">Registra cuándo y quién recibió el paquete.</p>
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
              <input type="text" name="recibidoPor" value={form.recibidoPor} onChange={handleChange} maxLength={150} disabled={guardando} placeholder="Ej. Garita principal" className={inputClass(!!errores.recibidoPor)} />
              <ErrorMessage mensaje={errores.recibidoPor} />
            </FormField>
          </div>
        </section>
        {/* ESTADO */}
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-sm font-medium text-amber-800">El paquete será registrado automáticamente como Pendiente.</p>
          <p className="mt-1 text-xs text-amber-700">El estado cambiará a Entregado cuando el residente retire el paquete.</p>
        </div>
        {errorGeneral && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{errorGeneral}</div>}
        {/* BOTONES */}
        <div className="flex justify-end gap-3">
          <Link href="/paqueteria" className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">Cancelar</Link>
          <button type="submit" disabled={guardando || cargando || destinatarios.length === 0} className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50">
            {guardando ? "Registrando..." : "Registrar paquete"}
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
