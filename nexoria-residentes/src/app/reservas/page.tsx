
"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, CalendarDays, Clock3, Building2, Users, MapPin, Wallet, CheckCircle2, AlertCircle, LoaderCircle, House, QrCode, UserRound, RefreshCw, X, ChevronRight } from "lucide-react";
const API_URL = process.env.NEXT_PUBLIC_API_URL;
type Amenidad = {
  id_amenidad: number;
  id_condominio: number;
  nombre_amenidad: string;
  descripcion: string | null;
  capacidad: number | null;
  ubicacion: string | null;
  hora_inicio: string | null;
  hora_fin: string | null;
  costo_reserva: string | number | null;
  estado_administrativo: string;
  estado_actual: string;
  ocupada_hasta: string | null;
  proxima_reserva: string | null;
};
type Reserva = {
  id_reserva: number;
  id_amenidad: number;
  nombre_amenidad: string;
  estado_reserva: string;
  fecha_inicio: string;
  fecha_fin: string;
};
type RespuestaSesion = {
  autenticado?: boolean;
  usuario?: { rol_usuario: string };
};
const formatoDinero = (valor: string | number | null) => {
  const numero = Number(valor ?? 0);
  return Number.isFinite(numero) ? `Q ${numero.toFixed(2)}` : "No disponible";
};
const fechaLocal = (valor: string) => {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return valor;
  return fecha.toLocaleString("es-GT", { dateStyle: "medium", timeStyle: "short" });
};
const estadoReserva = (estado: string) => {
  switch (estado.toUpperCase()) {
    case "CONFIRMADA":
      return "bg-emerald-50 text-emerald-700";
    case "PENDIENTE":
      return "bg-amber-50 text-amber-700";
    case "RECHAZADA":
      return "bg-red-50 text-red-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
};
export default function ReservasPage() {
  const router = useRouter();
  const [verificando, setVerificando] = useState(true);
  const [autorizado, setAutorizado] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [amenidades, setAmenidades] = useState<Amenidad[]>([]);
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [seleccionada, setSeleccionada] = useState<Amenidad | null>(null);
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [seccion, setSeccion] = useState<"amenidades" | "reservas">("amenidades");
  const consultarDatos = useCallback(async () => {
    setCargando(true);
    setError("");
    try {
      if (!API_URL) throw new Error("API no configurada");
      const [respuestaAmenidades, respuestaReservas] = await Promise.all([
        fetch(`${API_URL}/api/amenidades`, { credentials: "include", cache: "no-store" }),
        fetch(`${API_URL}/api/residente/reservas`, { credentials: "include", cache: "no-store" })
      ]);
      if ([401, 403].includes(respuestaAmenidades.status) || [401, 403].includes(respuestaReservas.status)) {
        setAutorizado(false);
        router.replace("/login");
        return;
      }
      const datosAmenidades = await respuestaAmenidades.json();
      const datosReservas = await respuestaReservas.json();
      if (!respuestaAmenidades.ok) throw new Error(datosAmenidades.error || "No se pudieron consultar las amenidades");
      if (!respuestaReservas.ok) throw new Error(datosReservas.error || "No se pudieron consultar las reservaciones");
      if (!Array.isArray(datosAmenidades) || !Array.isArray(datosReservas)) throw new Error("El servidor devolvió datos inesperados");
      setAmenidades(datosAmenidades);
      setReservas(datosReservas);
    } catch (err) {
      console.error("Error al consultar reservaciones:", err);
      setError(err instanceof Error ? err.message : "No fue posible consultar la información");
    } finally {
      setCargando(false);
    }
  }, [router]);
  useEffect(() => {
    let activo = true;
    const verificar = async () => {
      try {
        if (!API_URL) throw new Error("API no configurada");
        const response = await fetch(`${API_URL}/api/auth/me`, { credentials: "include", cache: "no-store" });
        if (response.status === 401 || response.status === 403) {
          router.replace("/login");
          return;
        }
        if (!response.ok) throw new Error("No fue posible verificar la sesión");
        const data: RespuestaSesion = await response.json();
        if (!data.autenticado || data.usuario?.rol_usuario !== "RESIDENTE") {
          router.replace("/login");
          return;
        }
        if (activo) {
          setAutorizado(true);
          await consultarDatos();
        }
      } catch (err) {
        if (activo) setError(err instanceof Error ? err.message : "No fue posible verificar la sesión");
      } finally {
        if (activo) setVerificando(false);
      }
    };
    void verificar();
    return () => { activo = false; };
  }, [router, consultarDatos]);
  const solicitarReserva = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!seleccionada || guardando) return;
    setError("");
    setMensaje("");
    if (!fechaInicio || !fechaFin) {
      setError("Seleccioná la fecha y hora de inicio y finalización.");
      return;
    }
    const inicio = new Date(fechaInicio);
    const fin = new Date(fechaFin);
    if (Number.isNaN(inicio.getTime()) || Number.isNaN(fin.getTime())) {
      setError("Las fechas ingresadas no son válidas.");
      return;
    }
    if (inicio <= new Date()) {
      setError("La reservación debe comenzar en el futuro.");
      return;
    }
    if (fin <= inicio) {
      setError("La fecha de finalización debe ser posterior al inicio.");
      return;
    }
    const mismoDia = fechaInicio.slice(0, 10) === fechaFin.slice(0, 10);
    if (!mismoDia) {
      setError("Por ahora, seleccioná un horario dentro del mismo día.");
      return;
    }
    const horaInicio = fechaInicio.slice(11, 16);
    const horaFin = fechaFin.slice(11, 16);
    if (seleccionada.hora_inicio && horaInicio < seleccionada.hora_inicio.slice(0, 5)) {
      setError(`La amenidad abre a las ${seleccionada.hora_inicio}.`);
      return;
    }
    if (seleccionada.hora_fin && horaFin > seleccionada.hora_fin.slice(0, 5)) {
      setError(`La amenidad cierra a las ${seleccionada.hora_fin}.`);
      return;
    }
    setGuardando(true);
    try {
      if (!API_URL) throw new Error("API no configurada");
      const response = await fetch(`${API_URL}/api/reservas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          id_amenidad: seleccionada.id_amenidad,
          fecha_inicio: `${fechaInicio.slice(0, 16)}:00`,
          fecha_fin: `${fechaFin.slice(0, 16)}:00`
        })
      });
      const data = await response.json();
      if (response.status === 401 || response.status === 403) {
        setError(data.error || "No fue posible autorizar la reservación.");
        return;
      }
      if (!response.ok) {
        setError(data.error || "No se pudo registrar la reservación.");
        return;
      }
      setSeleccionada(null);
      setFechaInicio("");
      setFechaFin("");
      setSeccion("reservas");
      setMensaje("Solicitud registrada correctamente. Está pendiente de aprobación por Administración.");
      await consultarDatos();
    } catch (err) {
      console.error("Error al crear reservación:", err);
      setError("No se pudo confirmar la respuesta del servidor. Revisá tus reservas antes de intentar nuevamente.");
    } finally {
      setGuardando(false);
    }
  };
  if (verificando) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-slate-50">
        <LoaderCircle className="h-9 w-9 animate-spin text-blue-900" />
        <p className="text-sm text-slate-500">Verificando sesión...</p>
      </main>
    );
  }
  if (!autorizado) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-slate-50 px-5">
        <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-sm">
          <AlertCircle className="mx-auto mb-3 text-red-500" size={30} />
          <p className="text-sm text-slate-700">{error || "No tenés acceso a esta sección."}</p>
          <button onClick={() => router.replace("/login")} className="mt-5 rounded-xl bg-blue-950 px-6 py-3 text-sm font-semibold text-white">Volver al login</button>
        </div>
      </main>
    );
  }
  return (
    <main className="min-h-dvh bg-slate-50 pb-[calc(6rem+env(safe-area-inset-bottom))]">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
          <button onClick={() => router.push("/home")} aria-label="Volver al inicio" className="rounded-xl p-2 text-slate-700 hover:bg-slate-100">
            <ArrowLeft size={21} />
          </button>
          <Image src="/images/nexoria-logo.png" alt="NEXORIA" width={42} height={42} className="h-10 w-10 object-contain" />
          <div>
            <h1 className="font-bold text-slate-900">Reservaciones</h1>
            <p className="text-xs text-slate-500">NEXORIA Residentes</p>
          </div>
        </div>
      </header>
      <div className="mx-auto w-full max-w-5xl space-y-5 px-4 py-5 sm:px-6">
        <section className="rounded-3xl bg-gradient-to-br from-blue-950 to-blue-700 p-6 text-white sm:p-8">
          <CalendarDays className="mb-3 h-10 w-10" />
          <h2 className="text-2xl font-extrabold">Amenidades</h2>
          <p className="mt-2 text-sm leading-6 text-blue-100">Consultá los espacios de tu condominio y solicitá una reservación.</p>
        </section>
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-200/70 p-1">
          <button onClick={() => { setSeccion("amenidades"); setError(""); }} className={`rounded-xl px-3 py-3 text-sm font-semibold ${seccion === "amenidades" ? "bg-white text-blue-950 shadow-sm" : "text-slate-600"}`}>
            Amenidades
          </button>
          <button onClick={() => { setSeccion("reservas"); setError(""); }} className={`rounded-xl px-3 py-3 text-sm font-semibold ${seccion === "reservas" ? "bg-white text-blue-950 shadow-sm" : "text-slate-600"}`}>
            Mis reservas ({reservas.length})
          </button>
        </div>
        {error && (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}
        {mensaje && (
          <div role="status" className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <CheckCircle2 size={19} className="shrink-0" />
            <p>{mensaje}</p>
          </div>
        )}
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900">{seccion === "amenidades" ? "Espacios disponibles" : "Historial de reservaciones"}</h3>
          <button onClick={() => void consultarDatos()} disabled={cargando} aria-label="Actualizar datos" className="rounded-lg p-2 text-blue-900 disabled:opacity-40">
            <RefreshCw size={19} className={cargando ? "animate-spin" : ""} />
          </button>
        </div>
        {cargando ? (
          <div className="flex items-center justify-center gap-3 rounded-2xl bg-white p-8 text-sm text-slate-500">
            <LoaderCircle size={20} className="animate-spin" /> Cargando información...
          </div>
        ) : seccion === "amenidades" ? (
          amenidades.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">No hay amenidades registradas en tu condominio.</div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {amenidades.map((amenidad) => {
                const activa = amenidad.estado_administrativo === "Activa";
                return (
                  <article key={amenidad.id_amenidad} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-800">
                        <Building2 size={24} />
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${activa ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                        {amenidad.estado_actual}
                      </span>
                    </div>
                    <h4 className="mt-4 text-lg font-bold text-slate-900">{amenidad.nombre_amenidad}</h4>
                    {amenidad.descripcion && <p className="mt-2 text-sm leading-6 text-slate-500">{amenidad.descripcion}</p>}
                    <div className="mt-4 space-y-2 text-sm text-slate-600">
                      {amenidad.ubicacion && <p className="flex items-center gap-2"><MapPin size={16} /> {amenidad.ubicacion}</p>}
                      {amenidad.capacidad !== null && <p className="flex items-center gap-2"><Users size={16} /> Capacidad: {amenidad.capacidad} personas</p>}
                      {amenidad.hora_inicio && amenidad.hora_fin && <p className="flex items-center gap-2"><Clock3 size={16} /> {amenidad.hora_inicio} - {amenidad.hora_fin}</p>}
                      <p className="flex items-center gap-2 font-semibold text-slate-900"><Wallet size={16} /> {formatoDinero(amenidad.costo_reserva)}</p>
                      {amenidad.proxima_reserva && <p className="text-xs text-slate-500">Próxima reserva confirmada: {amenidad.proxima_reserva}</p>}
                    </div>
                    <button disabled={!activa} onClick={() => { setSeleccionada(amenidad); setFechaInicio(""); setFechaFin(""); setError(""); setMensaje(""); }} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-950 px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300">
                      {activa ? "Solicitar reservación" : "No disponible"} {activa && <ChevronRight size={17} />}
                    </button>
                  </article>
                );
              })}
            </div>
          )
        ) : reservas.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Todavía no tenés reservaciones registradas.</div>
        ) : (
          <div className="space-y-3">
            {reservas.map((reserva) => (
              <article key={reserva.id_reserva} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-slate-900">{reserva.nombre_amenidad}</h4>
                    <p className="mt-1 text-xs text-slate-500">Reservación #{reserva.id_reserva}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${estadoReserva(reserva.estado_reserva)}`}>{reserva.estado_reserva}</span>
                </div>
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                  <p className="flex items-start gap-2"><CalendarDays size={17} className="shrink-0" /> Inicio: {fechaLocal(reserva.fecha_inicio)}</p>
                  <p className="flex items-start gap-2"><Clock3 size={17} className="shrink-0" /> Finaliza: {fechaLocal(reserva.fecha_fin)}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
      {seleccionada && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 sm:items-center sm:p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="titulo-formulario" className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-3xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="titulo-formulario" className="text-xl font-bold text-slate-900">Nueva reservación</h3>
                <p className="mt-1 text-sm text-slate-500">{seleccionada.nombre_amenidad}</p>
              </div>
              <button onClick={() => setSeleccionada(null)} disabled={guardando} aria-label="Cerrar formulario" className="rounded-lg p-2 text-slate-500 disabled:opacity-40"><X size={21} /></button>
            </div>
            <form onSubmit={solicitarReserva} className="mt-6 space-y-5">
              <div>
                <label htmlFor="fecha_inicio" className="mb-2 block text-sm font-semibold text-slate-700">Fecha y hora de inicio</label>
                <input id="fecha_inicio" type="datetime-local" required value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-3 text-base text-slate-900" />
              </div>
              <div>
                <label htmlFor="fecha_fin" className="mb-2 block text-sm font-semibold text-slate-700">Fecha y hora de finalización</label>
                <input id="fecha_fin" type="datetime-local" required value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-3 text-base text-slate-900" />
              </div>
              <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-900">
                <p>Horario: {seleccionada.hora_inicio || "No definido"} - {seleccionada.hora_fin || "No definido"}</p>
                <p className="mt-2 font-semibold">Costo: {formatoDinero(seleccionada.costo_reserva)}</p>
                <p className="mt-2 text-xs leading-5">La solicitud quedará pendiente de aprobación por Administración. Este formulario no realiza ningún cobro.</p>
              </div>
              {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              <button type="submit" disabled={guardando} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-950 px-4 py-4 text-sm font-semibold text-white disabled:opacity-60">
                {guardando && <LoaderCircle size={18} className="animate-spin" />}
                {guardando ? "Registrando solicitud..." : "Solicitar reservación"}
              </button>
            </form>
          </div>
        </div>
      )}
      <nav aria-label="Navegación principal" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto grid max-w-xl grid-cols-3 px-3 py-2">
          <button onClick={() => router.push("/home")} className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-slate-500"><House size={22} /> Inicio</button>
          <button onClick={() => router.push("/visitas")} className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-slate-500"><QrCode size={22} /> Visitas</button>
          <div aria-current="page" className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl bg-blue-50 text-xs font-semibold text-blue-900"><CalendarDays size={22} /> Reservas</div>
        </div>
      </nav>
    </main>
  );
}
