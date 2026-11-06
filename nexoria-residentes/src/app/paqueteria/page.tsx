
"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft, Package, PackageCheck, Clock3, Truck,
  MapPin, CalendarDays, Hash, UserRound, RefreshCw,
  LoaderCircle, AlertCircle, Inbox, ChevronDown, ChevronUp
} from "lucide-react";
import ResidentBottomNav from "@/components/layout/ResidentBottomNav";
const API_URL = process.env.NEXT_PUBLIC_API_URL;
type Paquete = {
  id_paquete: number;
  id_apartamento: number;
  id_residente: number | null;
  nombre_destinatario: string;
  empresa_transporte: string;
  numero_guia: string | null;
  recibido_por: string;
  observaciones: string | null;
  tipo: string;
  estado: string;
  fecha_recepcion: string;
  fecha_entrega: string | null;
  entregado_a: string | null;
  entregado_por: string | null;
  propiedad: string;
  torre_bloque: string | null;
};
type Filtro = "TODOS" | "PENDIENTE" | "ENTREGADO";
function formatearFecha(fecha: string | null) {
  if (!fecha) return "Sin registrar";
  const valor = new Date(fecha);
  if (Number.isNaN(valor.getTime())) return "Fecha no disponible";
  return valor.toLocaleString("es-GT", {
    timeZone: "America/Guatemala",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}
export default function PaqueteriaPage() {
  const router = useRouter();
  const [verificando, setVerificando] = useState(true);
  const [autorizado, setAutorizado] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [paquetes, setPaquetes] = useState<Paquete[]>([]);
  const [filtro, setFiltro] = useState<Filtro>("TODOS");
  const [expandido, setExpandido] = useState<number | null>(null);
  const [error, setError] = useState("");
  const cargarPaquetes = useCallback(async () => {
    try {
      setCargando(true);
      setError("");
      if (!API_URL) throw new Error("API no configurada");
      const response = await fetch(`${API_URL}/api/residente/paqueteria`, {
        credentials: "include",
        cache: "no-store"
      });
      if (response.status === 401 || response.status === 403) {
        router.replace("/login");
        return;
      }
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "No se pudo consultar la paquetería.");
      }
      if (!Array.isArray(data)) {
        throw new Error("El servidor devolvió información inválida.");
      }
      setPaquetes(data);
    } catch (err) {
      console.error("Error al consultar paquetería:", err);
      setError(err instanceof Error ? err.message : "No fue posible conectar con el servidor.");
    } finally {
      setCargando(false);
    }
  }, [router]);
  useEffect(() => {
    let activo = true;
    const iniciar = async () => {
      try {
        if (!API_URL) throw new Error("API no configurada");
        const response = await fetch(`${API_URL}/api/auth/me`, {
          credentials: "include",
          cache: "no-store"
        });
        if (response.status === 401 || response.status === 403) {
          router.replace("/login");
          return;
        }
        if (!response.ok) throw new Error("No se pudo verificar la sesión.");
        const data = await response.json();
        if (data.usuario?.rol_usuario !== "RESIDENTE") {
          if (activo) setError("Esta sección es exclusiva para residentes.");
          return;
        }
        if (activo) {
          setAutorizado(true);
          await cargarPaquetes();
        }
      } catch (err) {
        console.error("Error al verificar sesión:", err);
        if (activo) setError("No fue posible verificar tu sesión.");
      } finally {
        if (activo) setVerificando(false);
      }
    };
    void iniciar();
    return () => { activo = false; };
  }, [router, cargarPaquetes]);
  const pendientes = paquetes.filter(p => p.estado === "PENDIENTE").length;
  const entregados = paquetes.filter(p => p.estado === "ENTREGADO").length;
  const paquetesFiltrados = paquetes.filter(p => filtro === "TODOS" || p.estado === filtro);
  if (verificando) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-slate-50">
        <LoaderCircle className="h-10 w-10 animate-spin text-blue-900" />
        <p className="text-sm text-slate-500">Verificando sesión...</p>
      </main>
    );
  }
  if (!autorizado) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-slate-50 px-5">
        <div className="w-full max-w-sm rounded-3xl bg-white p-7 text-center shadow-sm">
          <AlertCircle className="mx-auto h-10 w-10 text-red-500" />
          <p className="mt-4 text-sm text-slate-700">{error || "No tenés acceso a esta sección."}</p>
          <button onClick={() => router.replace("/login")} className="mt-5 w-full rounded-xl bg-blue-950 py-3 font-semibold text-white">
            Ir al login
          </button>
        </div>
      </main>
    );
  }
  return (
    <main className="min-h-dvh bg-slate-50 pb-[calc(7rem+env(safe-area-inset-bottom))]">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => router.push("/home")} aria-label="Volver al inicio" className="rounded-xl p-2 text-slate-700 hover:bg-slate-100">
              <ArrowLeft size={21} />
            </button>
            <Image src="/images/nexoria-logo.png" alt="NEXORIA" width={43} height={43} className="h-10 w-10 object-contain" />
            <div>
              <h1 className="font-bold text-slate-900">Paquetería</h1>
              <p className="text-xs text-slate-500">NEXORIA Residentes</p>
            </div>
          </div>
          <button onClick={() => void cargarPaquetes()} disabled={cargando} aria-label="Actualizar paquetes" className="rounded-xl p-2 text-blue-900 hover:bg-blue-50 disabled:opacity-50">
            <RefreshCw size={22} className={cargando ? "animate-spin" : ""} />
          </button>
        </div>
      </header>
      <div className="mx-auto max-w-2xl space-y-5 px-4 py-6 sm:px-6">
        <section className="rounded-3xl bg-gradient-to-br from-blue-950 to-blue-700 p-6 text-white">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
            <Package size={25} />
          </div>
          <h2 className="text-2xl font-extrabold">Mis paquetes</h2>
          <p className="mt-2 text-sm leading-6 text-blue-100">
            Consultá los paquetes que llegaron a garita y revisá el historial de tus entregas.
          </p>
        </section>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-amber-100 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-amber-600">
              <Clock3 size={19} />
              <span className="text-xs font-semibold">Por recoger</span>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-slate-900">{pendientes}</p>
            <p className="mt-1 text-xs text-slate-500">Pendientes en garita</p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-emerald-700">
              <PackageCheck size={19} />
              <span className="text-xs font-semibold">Entregados</span>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-slate-900">{entregados}</p>
            <p className="mt-1 text-xs text-slate-500">Historial registrado</p>
          </div>
        </div>
        {pendientes > 0 && (
          <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4">
            <Inbox size={21} className="mt-0.5 shrink-0 text-blue-800" />
            <div>
              <p className="text-sm font-bold text-blue-950">
                {pendientes === 1 ? "Tenés un paquete esperando" : `Tenés ${pendientes} paquetes esperando`}
              </p>
              <p className="mt-1 text-xs leading-5 text-blue-800">
                Podés acercarte a garita para recoger tus paquetes pendientes.
              </p>
            </div>
          </div>
        )}
        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-lg font-bold text-slate-900">Listado de paquetes</h3>
            <span className="text-xs font-medium text-slate-500">{paquetesFiltrados.length} registros</span>
          </div>
          <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-200/60 p-1">
            {([
              { valor: "TODOS", texto: "Todos" },
              { valor: "PENDIENTE", texto: "Pendientes" },
              { valor: "ENTREGADO", texto: "Entregados" }
            ] as const).map(item => (
              <button
                key={item.valor}
                onClick={() => setFiltro(item.valor)}
                className={`rounded-xl px-2 py-3 text-xs font-semibold transition sm:text-sm ${filtro === item.valor ? "bg-white text-blue-950 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
              >
                {item.texto}
              </button>
            ))}
          </div>
        </section>
        {error && (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}
        {cargando && paquetes.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-12">
            <LoaderCircle className="h-8 w-8 animate-spin text-blue-900" />
            <p className="text-sm text-slate-500">Cargando paquetes...</p>
          </div>
        ) : paquetesFiltrados.length === 0 && !error ? (
          <section className="rounded-3xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
            <Inbox className="mx-auto h-12 w-12 text-slate-300" />
            <h3 className="mt-4 text-base font-bold text-slate-900">No hay paquetes</h3>
            <p className="mt-2 text-sm text-slate-500">
              {filtro === "PENDIENTE" ? "No tenés paquetes pendientes de recoger." : filtro === "ENTREGADO" ? "Todavía no hay entregas registradas." : "Todavía no hay paquetes registrados para vos."}
            </p>
          </section>
        ) : (
          <div className="space-y-4">
            {paquetesFiltrados.map(paquete => {
              const pendiente = paquete.estado === "PENDIENTE";
              const abierto = expandido === paquete.id_paquete;
              return (
                <article key={paquete.id_paquete} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                  <div className="p-5">
                    <div className="flex items-start gap-3">
                      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${pendiente ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>
                        {pendiente ? <Package size={24} /> : <PackageCheck size={24} />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h4 className="break-words text-base font-bold text-slate-900">{paquete.empresa_transporte}</h4>
                            <p className="mt-0.5 text-xs text-slate-500">{paquete.tipo} #{paquete.id_paquete}</p>
                          </div>
                          <span className={`rounded-full px-3 py-1.5 text-[11px] font-bold ${pendiente ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>
                            {pendiente ? "Por recoger" : paquete.estado === "ENTREGADO" ? "Entregado" : paquete.estado}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-5 space-y-3">
                      <div className="flex items-start gap-3 text-sm text-slate-700">
                        <UserRound size={17} className="mt-0.5 shrink-0 text-slate-400" />
                        <span className="min-w-0 break-words">{paquete.nombre_destinatario}</span>
                      </div>
                      <div className="flex items-start gap-3 text-sm text-slate-700">
                        <MapPin size={17} className="mt-0.5 shrink-0 text-slate-400" />
                        <span>Propiedad {paquete.propiedad}{paquete.torre_bloque ? ` · ${paquete.torre_bloque}` : ""}</span>
                      </div>
                      <div className="flex items-start gap-3 text-sm text-slate-700">
                        <CalendarDays size={17} className="mt-0.5 shrink-0 text-slate-400" />
                        <span>Recibido: {formatearFecha(paquete.fecha_recepcion)}</span>
                      </div>
                    </div>
                    <button onClick={() => setExpandido(abierto ? null : paquete.id_paquete)} aria-expanded={abierto} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-blue-900 hover:bg-blue-50">
                      {abierto ? "Ocultar detalles" : "Ver detalles"}
                      {abierto ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                    </button>
                  </div>
                  {abierto && (
                    <div className="space-y-4 border-t border-slate-100 bg-slate-50 p-5">
                      <div className="flex items-start gap-3">
                        <Hash size={18} className="mt-0.5 shrink-0 text-slate-400" />
                        <div className="min-w-0">
                          <p className="text-xs text-slate-500">Número de guía</p>
                          <p className="mt-1 break-all text-sm font-semibold text-slate-800">{paquete.numero_guia || "No registrado"}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <UserRound size={18} className="mt-0.5 shrink-0 text-slate-400" />
                        <div>
                          <p className="text-xs text-slate-500">Recibido en garita por</p>
                          <p className="mt-1 text-sm font-semibold text-slate-800">{paquete.recibido_por}</p>
                        </div>
                      </div>
                      {paquete.observaciones && (
                        <div className="rounded-xl bg-white p-4">
                          <p className="text-xs font-semibold text-slate-500">Observaciones</p>
                          <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-700">{paquete.observaciones}</p>
                        </div>
                      )}
                      {!pendiente && (
                        <div className="space-y-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                          <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                            <PackageCheck size={18} /> Información de entrega
                          </div>
                          <p className="text-sm text-slate-700"><span className="font-semibold">Fecha:</span> {formatearFecha(paquete.fecha_entrega)}</p>
                          <p className="text-sm text-slate-700"><span className="font-semibold">Entregado a:</span> {paquete.entregado_a || "No registrado"}</p>
                          <p className="text-sm text-slate-700"><span className="font-semibold">Entregado por:</span> {paquete.entregado_por || "No registrado"}</p>
                        </div>
                      )}
                      {pendiente && (
                        <div className="flex items-start gap-3 rounded-xl bg-blue-50 p-4">
                          <Truck size={19} className="mt-0.5 shrink-0 text-blue-800" />
                          <p className="text-xs leading-5 text-blue-900">
                            Tu paquete está pendiente de entrega. Acercate a garita para recogerlo.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
        <p className="text-center text-xs leading-5 text-slate-400">
          La información se actualiza con los registros de paquetería de NEXORIA.
        </p>
      </div>
      <ResidentBottomNav />
    </main>
  );
}
