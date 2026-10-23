
"use client";
import { useCallback, useEffect, useState } from "react";
import { ArrowDownRight, ArrowUpRight, CarFront, LogOut, QrCode, ScanLine, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";
type AccesoActivo = {
  id_acceso: number;
  tipo_persona: string;
};
type Movimiento = {
  id_acceso: number;
  tipo_persona: string;
  movimiento: string;
  fecha: string;
  vivienda: string;
  tipo_propiedad: string;
  torre_bloque: string | null;
  nombre_persona: string;
  registrado_por: string;
  placa?: string | null;
};
type ResumenAccesos = {
  residentes: number;
  visitantes: number;
};
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
export default function AccessPage() {
  const [resumen, setResumen] = useState<ResumenAccesos>({ residentes: 0, visitantes: 0 });
  const [actividad, setActividad] = useState<Movimiento[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const cargarDatos = useCallback(async (signal?: AbortSignal) => {
    try {
      const [respuestaActivos, respuestaActividad] = await Promise.all([
        fetch(`${API_URL}/api/accesos/activos`, { credentials: "include", cache: "no-store", signal }),
        fetch(`${API_URL}/api/accesos/actividad`, { credentials: "include", cache: "no-store", signal })
      ]);
      if (!respuestaActivos.ok || !respuestaActividad.ok) {
        throw new Error("No se pudo consultar la información de Garita.");
      }
      const datosActivos = await respuestaActivos.json();
      const datosActividad = await respuestaActividad.json();
      if (signal?.aborted) return;
      setResumen({
        residentes: Number(datosActivos.residentes) || 0,
        visitantes: Number(datosActivos.visitantes) || 0
      });
      setActividad(Array.isArray(datosActividad.actividad) ? datosActividad.actividad : []);
      setError("");
    } catch (err) {
      if (signal?.aborted) return;
      setError(err instanceof Error ? err.message : "Error al cargar los accesos.");
    } finally {
      if (!signal?.aborted) setCargando(false);
    }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    void cargarDatos(controller.signal);
    const intervalo = window.setInterval(() => {
      void cargarDatos(controller.signal);
    }, 30000);
    return () => {
      controller.abort();
      window.clearInterval(intervalo);
    };
  }, [cargarDatos]);
  const formatearHora = (fecha: string) => {
    const valor = new Date(fecha);
    if (Number.isNaN(valor.getTime())) return "Sin hora";
    return valor.toLocaleTimeString("es-GT", {
      timeZone: "America/Guatemala",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
  };
  const formatearVivienda = (item: Movimiento) => {
    const tipo = item.tipo_propiedad === "CASA" ? "Casa" : "Apartamento";
    return `${tipo} ${item.vivienda}${item.torre_bloque ? ` (${item.torre_bloque})` : ""}`;
  };
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Garita</h1>
          <p className="mt-1 text-sm text-slate-500">Control de entradas y salidas del residencial.</p>
        </div>
        <section className="grid gap-4 md:grid-cols-3">
          <Link href="/accesos/residentes/entrada" className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-slate-300 hover:shadow-md">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700"><CarFront size={22} /></div>
            <h2 className="font-semibold text-slate-900">Entrada residente</h2>
            <p className="mt-1 text-sm text-slate-500">Buscar por nombre o número de placa.</p>
          </Link>
          <Link href="/accesos/visitantes/entrada" className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-slate-300 hover:shadow-md">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700"><QrCode size={22} /></div>
            <h2 className="font-semibold text-slate-900">Escanear QR</h2>
            <p className="mt-1 text-sm text-slate-500">Validar autorización de visitantes.</p>
          </Link>
          <Link href="/accesos/salida" className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-slate-300 hover:shadow-md">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700"><LogOut size={22} /></div>
            <h2 className="font-semibold text-slate-900">Registrar salida</h2>
            <p className="mt-1 text-sm text-slate-500">Registrar la salida de residentes o visitantes.</p>
          </Link>
        </section>
        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Residentes dentro</p>
                <p className="mt-1 text-3xl font-semibold text-slate-900">{cargando ? "..." : resumen.residentes}</p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600"><Users size={22} /></div>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Visitantes dentro</p>
                <p className="mt-1 text-3xl font-semibold text-slate-900">{cargando ? "..." : resumen.visitantes}</p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600"><ShieldCheck size={22} /></div>
            </div>
          </div>
        </section>
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div className="flex items-center gap-2">
              <ScanLine size={18} className="text-slate-500" />
              <div>
                <h2 className="font-semibold text-slate-900">Actividad reciente</h2>
                <p className="mt-0.5 text-sm text-slate-500">Últimos movimientos registrados en garita.</p>
              </div>
            </div>
            <button type="button" onClick={() => void cargarDatos()} className="text-sm font-medium text-slate-600 transition hover:text-slate-900">
              Actualizar
            </button>
          </div>
          {error && <p role="alert" className="border-b border-red-100 bg-red-50 px-5 py-3 text-sm text-red-700">{error}</p>}
          <div className="overflow-x-auto">
            <div className="max-h-[340px] overflow-y-auto">
              <table className="w-full">
                <thead className="sticky top-0 z-10 bg-slate-50">
                  <tr className="text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-3">Movimiento</th>
                    <th className="px-5 py-3">Persona</th>
                    <th className="px-5 py-3">Vivienda</th>
                    <th className="px-5 py-3">Placa</th>
                    <th className="px-5 py-3">Hora</th>
                    <th className="px-5 py-3">Registrado por</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {actividad.map((item) => {
                    const isEntry = item.movimiento === "Entrada";
                    return (
                      <tr key={`${item.id_acceso}-${item.movimiento}`} className="transition hover:bg-slate-50">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${isEntry ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}>
                              {isEntry ? <ArrowDownRight size={17} /> : <ArrowUpRight size={17} />}
                            </div>
                            <span className="text-sm font-medium text-slate-700">{item.movimiento}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-sm font-medium text-slate-900">{item.nombre_persona}</p>
                          <p className="mt-0.5 text-xs text-slate-500">{item.tipo_persona === "RESIDENTE" ? "Residente" : "Visitante"}</p>
                        </td>
                        <td className="px-5 py-4 text-sm text-slate-600">{formatearVivienda(item)}</td>
                        <td className="px-5 py-4 text-sm font-medium text-slate-600">{item.placa || "Sin registrar"}</td>
                        <td className="px-5 py-4 text-sm text-slate-600">{formatearHora(item.fecha)}</td>
                        <td className="px-5 py-4 text-sm text-slate-600">{item.registrado_por}</td>
                      </tr>
                    );
                  })}
                  {!cargando && actividad.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-500">No hay movimientos registrados.</td>
                    </tr>
                  )}
                  {cargando && (
                    <tr>
                      <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-500">Cargando actividad reciente...</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
