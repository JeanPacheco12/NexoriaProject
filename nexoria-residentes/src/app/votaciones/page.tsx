
"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, Vote, CalendarDays, Building2, CheckCircle2, AlertCircle, LoaderCircle, RefreshCw, House, QrCode, UserRound, Clock3, ChevronRight, ShieldCheck, X } from "lucide-react";
const API_URL = process.env.NEXT_PUBLIC_API_URL;
type Votacion = {
  id_votacion: number;
  id_asamblea: number | null;
  titulo: string;
  descripcion: string | null;
  fecha_inicio: string;
  fecha_cierre: string;
  estado: string;
  estado_actual: string;
  total_opciones?: number;
  propiedades_que_votaron?: number;
};
type Opcion = {
  id_opcion: number;
  texto_opcion: string;
  orden: number;
};
type Propiedad = {
  id_apartamento: number;
  numero_identificador: string;
  torre_bloque: string | null;
  ya_voto: boolean;
};
type Detalle = {
  votacion: Votacion;
  opciones: Opcion[];
  propiedades: Propiedad[];
};
type Sesion = {
  autenticado?: boolean;
  usuario?: { rol_usuario: string };
};
function formatoFecha(valor: string) {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return "Fecha no disponible";
  return fecha.toLocaleString("es-GT", {
    dateStyle: "medium",
    timeStyle: "short"
  });
}
function etiquetaEstado(estado: string) {
  if (estado === "ACTIVA") return { texto: "Activa", estilo: "bg-emerald-50 text-emerald-700" };
  if (estado === "PROGRAMADA") return { texto: "Programada", estilo: "bg-blue-50 text-blue-700" };
  return { texto: "Cerrada", estilo: "bg-slate-100 text-slate-600" };
}
export default function VotacionesPage() {
  const router = useRouter();
  const [verificando, setVerificando] = useState(true);
  const [autorizado, setAutorizado] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [votaciones, setVotaciones] = useState<Votacion[]>([]);
  const [detalle, setDetalle] = useState<Detalle | null>(null);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);
  const [idApartamento, setIdApartamento] = useState("");
  const [idOpcion, setIdOpcion] = useState("");
  const [confirmando, setConfirmando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [errorDetalle, setErrorDetalle] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [filtro, setFiltro] = useState<"todas" | "activas" | "historial">("todas");
  const cargarVotaciones = useCallback(async () => {
    setCargando(true);
    setError("");
    try {
      if (!API_URL) throw new Error("Falta configurar NEXT_PUBLIC_API_URL");
      const response = await fetch(`${API_URL}/api/residente/votaciones`, {
        credentials: "include",
        cache: "no-store"
      });
      if (response.status === 401 || response.status === 403) {
        router.replace("/login");
        return;
      }
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "No se pudieron consultar las votaciones");
      }
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("El servidor devolvió información inesperada");
      setVotaciones(data);
    } catch (err) {
      console.error("Error al consultar votaciones:", err);
      setError(err instanceof Error ? err.message : "No se pudieron cargar las votaciones");
    } finally {
      setCargando(false);
    }
  }, [router]);
  useEffect(() => {
    let activo = true;
    const verificar = async () => {
      try {
        if (!API_URL) throw new Error("Falta configurar NEXT_PUBLIC_API_URL");
        const response = await fetch(`${API_URL}/api/auth/me`, {
          credentials: "include",
          cache: "no-store"
        });
        if (response.status === 401 || response.status === 403) {
          router.replace("/login");
          return;
        }
        if (!response.ok) throw new Error("No se pudo verificar la sesión");
        const data: Sesion = await response.json();
        if (!data.autenticado || data.usuario?.rol_usuario !== "RESIDENTE") {
          router.replace("/login");
          return;
        }
        if (activo) {
          setAutorizado(true);
          await cargarVotaciones();
        }
      } catch (err) {
        if (activo) setError(err instanceof Error ? err.message : "No se pudo verificar la sesión");
      } finally {
        if (activo) setVerificando(false);
      }
    };
    void verificar();
    return () => { activo = false; };
  }, [router, cargarVotaciones]);
  const abrirVotacion = async (id: number) => {
    setCargandoDetalle(true);
    setDetalle(null);
    setErrorDetalle("");
    setError("");
    setMensaje("");
    setIdApartamento("");
    setIdOpcion("");
    try {
      if (!API_URL) throw new Error("API no configurada");
      const response = await fetch(`${API_URL}/api/residente/votaciones/${id}`, {
        credentials: "include",
        cache: "no-store"
      });
      if (response.status === 401 || response.status === 403) {
        router.replace("/login");
        return;
      }
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "No se pudo consultar la votación");
      }
      const data: Detalle = await response.json();
      if (!data.votacion || !Array.isArray(data.opciones) || !Array.isArray(data.propiedades)) {
        throw new Error("El detalle recibido no tiene el formato esperado");
      }
      setDetalle(data);
      const pendientes = data.propiedades.filter(propiedad => !propiedad.ya_voto);
      if (pendientes.length === 1) setIdApartamento(String(pendientes[0].id_apartamento));
    } catch (err) {
      setErrorDetalle(err instanceof Error ? err.message : "No se pudo consultar el detalle");
    } finally {
      setCargandoDetalle(false);
    }
  };
  const registrarVoto = async () => {
    if (!detalle || enviando || !idApartamento || !idOpcion) return;
    setEnviando(true);
    setErrorDetalle("");
    try {
      if (!API_URL) throw new Error("API no configurada");
      const response = await fetch(`${API_URL}/api/votaciones/${detalle.votacion.id_votacion}/votar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          id_apartamento: Number(idApartamento),
          id_opcion: Number(idOpcion)
        })
      });
      if (response.status === 401 || response.status === 403) {
        router.replace("/login");
        return;
      }
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "No se pudo registrar el voto");
      setConfirmando(false);
      setMensaje(data.mensaje || "Voto registrado correctamente.");
      setIdOpcion("");
      const idActual = detalle.votacion.id_votacion;
      setDetalle(null);
      await cargarVotaciones();
      await abrirVotacion(idActual);
      setMensaje("Tu voto fue registrado correctamente. Esta propiedad ya participó.");
    } catch (err) {
      console.error("Error al votar:", err);
      setConfirmando(false);
      setErrorDetalle(err instanceof Error ? err.message : "No fue posible confirmar el voto. Revisá la participación antes de reintentarlo.");
    } finally {
      setEnviando(false);
    }
  };
  const votacionesFiltradas = votaciones.filter(votacion => {
    if (filtro === "activas") return votacion.estado_actual === "ACTIVA";
    if (filtro === "historial") return votacion.estado_actual === "CERRADA";
    return true;
  });
  const votacionActiva = detalle?.votacion.estado_actual === "ACTIVA";
  const propiedadSeleccionada = detalle?.propiedades.find(propiedad => String(propiedad.id_apartamento) === idApartamento);
  const opcionSeleccionada = detalle?.opciones.find(opcion => String(opcion.id_opcion) === idOpcion);
  const puedeVotar = Boolean(votacionActiva && propiedadSeleccionada && !propiedadSeleccionada.ya_voto && opcionSeleccionada);
  if (verificando) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-slate-50">
        <LoaderCircle size={34} className="animate-spin text-blue-900" />
        <p className="text-sm text-slate-500">Verificando sesión...</p>
      </main>
    );
  }
  if (!autorizado) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-slate-50 px-5">
        <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-sm">
          <AlertCircle size={30} className="mx-auto mb-3 text-red-500" />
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
          <button type="button" onClick={() => detalle ? setDetalle(null) : router.push("/home")} aria-label="Volver" className="rounded-xl p-2 text-slate-700 hover:bg-slate-100">
            <ArrowLeft size={21} />
          </button>
          <Image src="/images/nexoria-logo.png" alt="NEXORIA" width={42} height={42} className="h-10 w-10 object-contain" />
          <div>
            <h1 className="font-bold text-slate-900">Votaciones</h1>
            <p className="text-xs text-slate-500">NEXORIA Residentes</p>
          </div>
        </div>
      </header>
      <div className="mx-auto w-full max-w-5xl space-y-5 px-4 py-5 sm:px-6">
        <section className="rounded-3xl bg-gradient-to-br from-blue-950 to-blue-700 p-6 text-white sm:p-8">
          <Vote className="mb-3 h-10 w-10" />
          <h2 className="text-2xl font-extrabold">Participación comunitaria</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">Consultá las votaciones convocadas por tu condominio y participá con tus propiedades autorizadas.</p>
        </section>
        {mensaje && (
          <div role="status" className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <CheckCircle2 size={19} className="shrink-0" />
            <p>{mensaje}</p>
          </div>
        )}
        {error && (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}
        {!detalle && (
          <>
            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-200/70 p-1">
              {(["todas", "activas", "historial"] as const).map(item => (
                <button key={item} onClick={() => setFiltro(item)} className={`rounded-xl px-2 py-3 text-sm font-semibold ${filtro === item ? "bg-white text-blue-950 shadow-sm" : "text-slate-600"}`}>
                  {item === "todas" ? "Todas" : item === "activas" ? "Activas" : "Cerradas"}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900">Votaciones del condominio</h3>
              <button onClick={() => void cargarVotaciones()} disabled={cargando} aria-label="Actualizar votaciones" className="rounded-xl p-2 text-blue-900 disabled:opacity-40">
                <RefreshCw size={19} className={cargando ? "animate-spin" : ""} />
              </button>
            </div>
            {cargando ? (
              <div className="flex items-center justify-center gap-3 rounded-2xl bg-white p-8 text-sm text-slate-500">
                <LoaderCircle size={20} className="animate-spin" /> Consultando votaciones...
              </div>
            ) : votacionesFiltradas.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
                <Vote size={32} className="mx-auto mb-3 text-slate-400" />
                <p className="text-sm text-slate-500">No hay votaciones para mostrar en esta categoría.</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {votacionesFiltradas.map(votacion => {
                  const estado = etiquetaEstado(votacion.estado_actual);
                  return (
                    <article key={votacion.id_votacion} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-800">
                          <Vote size={23} />
                        </div>
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${estado.estilo}`}>{estado.texto}</span>
                      </div>
                      <h4 className="mt-4 text-lg font-bold text-slate-900">{votacion.titulo}</h4>
                      {votacion.descripcion && <p className="mt-2 text-sm leading-6 text-slate-500">{votacion.descripcion}</p>}
                      <div className="mt-4 space-y-2 text-sm text-slate-600">
                        <p className="flex items-start gap-2"><CalendarDays size={16} className="mt-0.5 shrink-0" /> Inicio: {formatoFecha(votacion.fecha_inicio)}</p>
                        <p className="flex items-start gap-2"><Clock3 size={16} className="mt-0.5 shrink-0" /> Cierre: {formatoFecha(votacion.fecha_cierre)}</p>
                        <p className="text-xs text-slate-500">Opciones: {votacion.total_opciones ?? "No disponible"}</p>
                        {(votacion.propiedades_que_votaron ?? 0) > 0 && (
                          <p className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 size={15} /> {votacion.propiedades_que_votaron} propiedad(es) con voto registrado
                          </p>
                        )}
                      </div>
                      <button onClick={() => void abrirVotacion(votacion.id_votacion)} disabled={cargandoDetalle} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-950 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">
                        Ver votación <ChevronRight size={17} />
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
        {cargandoDetalle && (
          <div className="flex items-center justify-center gap-3 rounded-2xl bg-white p-8 text-sm text-slate-500">
            <LoaderCircle size={20} className="animate-spin" /> Cargando detalle...
          </div>
        )}
        {errorDetalle && (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="shrink-0" />
            <p>{errorDetalle}</p>
          </div>
        )}
        {detalle && (
          <div className="space-y-5">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-bold text-slate-900">{detalle.votacion.titulo}</h3>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${etiquetaEstado(detalle.votacion.estado_actual).estilo}`}>
                  {etiquetaEstado(detalle.votacion.estado_actual).texto}
                </span>
              </div>
              {detalle.votacion.descripcion && <p className="mt-3 text-sm leading-6 text-slate-600">{detalle.votacion.descripcion}</p>}
              <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 text-sm text-slate-600 sm:grid-cols-2">
                <p className="flex items-start gap-2"><CalendarDays size={17} className="shrink-0" /> Inicio: {formatoFecha(detalle.votacion.fecha_inicio)}</p>
                <p className="flex items-start gap-2"><Clock3 size={17} className="shrink-0" /> Cierre: {formatoFecha(detalle.votacion.fecha_cierre)}</p>
              </div>
            </section>
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-4 flex items-center gap-2">
                <Building2 size={20} className="text-blue-900" />
                <h3 className="font-bold text-slate-900">Propiedad participante</h3>
              </div>
              {detalle.propiedades.length === 0 ? (
                <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">No tenés propiedades autorizadas para participar en esta votación.</p>
              ) : (
                <div className="space-y-2">
                  {detalle.propiedades.map(propiedad => (
                    <label key={propiedad.id_apartamento} className={`flex items-center gap-3 rounded-xl border p-4 ${propiedad.ya_voto ? "border-slate-200 bg-slate-50" : idApartamento === String(propiedad.id_apartamento) ? "border-blue-800 bg-blue-50" : "border-slate-200"}`}>
                      <input type="radio" name="propiedad-voto" value={propiedad.id_apartamento} checked={idApartamento === String(propiedad.id_apartamento)} onChange={() => setIdApartamento(String(propiedad.id_apartamento))} disabled={!votacionActiva || propiedad.ya_voto} className="h-4 w-4 accent-blue-900" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-slate-900">{propiedad.numero_identificador}</span>
                        {propiedad.torre_bloque && <span className="block text-xs text-slate-500">{propiedad.torre_bloque}</span>}
                      </span>
                      {propiedad.ya_voto && <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700"><CheckCircle2 size={15} /> Ya votó</span>}
                    </label>
                  ))}
                </div>
              )}
            </section>
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-4 flex items-center gap-2">
                <Vote size={20} className="text-blue-900" />
                <h3 className="font-bold text-slate-900">Seleccioná una opción</h3>
              </div>
              <div className="space-y-2">
                {detalle.opciones.map(opcion => (
                  <label key={opcion.id_opcion} className={`flex items-center gap-3 rounded-xl border p-4 ${idOpcion === String(opcion.id_opcion) ? "border-blue-800 bg-blue-50" : "border-slate-200"}`}>
                    <input type="radio" name="opcion-voto" value={opcion.id_opcion} checked={idOpcion === String(opcion.id_opcion)} onChange={() => setIdOpcion(String(opcion.id_opcion))} disabled={!votacionActiva || !detalle.propiedades.some(propiedad => !propiedad.ya_voto)} className="h-4 w-4 accent-blue-900" />
                    <span className="text-sm font-medium text-slate-800">{opcion.texto_opcion}</span>
                  </label>
                ))}
              </div>
              <p className="mt-4 flex items-start gap-2 rounded-xl bg-blue-50 p-3 text-xs leading-5 text-blue-900">
                <ShieldCheck size={17} className="shrink-0" />
                Cada propiedad puede emitir un único voto por votación. Una vez registrado, no podrá cambiarse.
              </p>
              <button type="button" onClick={() => setConfirmando(true)} disabled={!puedeVotar || enviando} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-950 px-4 py-3.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300">
                <Vote size={18} /> Confirmar mi voto
              </button>
              {!votacionActiva && <p className="mt-3 text-center text-xs text-slate-500">Esta votación no está activa y no admite nuevos votos.</p>}
            </section>
            <button type="button" onClick={() => { setDetalle(null); setErrorDetalle(""); }} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">Volver a votaciones</button>
          </div>
        )}
      </div>
      {confirmando && detalle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="confirmar-titulo" className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <h3 id="confirmar-titulo" className="text-xl font-bold text-slate-900">Confirmar participación</h3>
              <button onClick={() => setConfirmando(false)} disabled={enviando} aria-label="Cerrar" className="rounded-lg p-2 text-slate-500 disabled:opacity-40"><X size={20} /></button>
            </div>
            <p className="mt-4 text-sm text-slate-600">Estás por registrar un voto en <strong>{detalle.votacion.titulo}</strong>.</p>
            <div className="mt-4 space-y-3 rounded-xl bg-slate-50 p-4 text-sm">
              <div><p className="text-xs text-slate-500">Propiedad</p><p className="font-semibold text-slate-900">{propiedadSeleccionada?.numero_identificador}</p></div>
              <div><p className="text-xs text-slate-500">Opción seleccionada</p><p className="font-semibold text-slate-900">{opcionSeleccionada?.texto_opcion}</p></div>
            </div>
            <p className="mt-4 text-xs leading-5 text-amber-700">Esta acción es definitiva. No podrás modificar el voto después de enviarlo.</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setConfirmando(false)} disabled={enviando} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 disabled:opacity-50">Cancelar</button>
              <button type="button" onClick={() => void registrarVoto()} disabled={enviando || !puedeVotar} className="flex items-center justify-center gap-2 rounded-xl bg-blue-950 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60">
                {enviando && <LoaderCircle size={17} className="animate-spin" />}
                {enviando ? "Enviando..." : "Registrar voto"}
              </button>
            </div>
          </section>
        </div>
      )}
      <nav aria-label="Navegación principal" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto grid max-w-xl grid-cols-4 px-2 py-2">
          <button onClick={() => router.push("/home")} className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-slate-500"><House size={22} /> Inicio</button>
          <button onClick={() => router.push("/visitas")} className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-slate-500"><QrCode size={22} /> Visitas</button>
          <button onClick={() => router.push("/reservas")} className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-slate-500"><CalendarDays size={22} /> Reservas</button>
          <button onClick={() => router.push("/perfil")} className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-slate-500"><UserRound size={22} /> Perfil</button>
        </div>
      </nav>
    </main>
  );
}
