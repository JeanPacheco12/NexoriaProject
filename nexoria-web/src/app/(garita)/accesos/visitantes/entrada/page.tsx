"use client";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Camera, CheckCircle2, Clock3, Home, QrCode, UserRound } from "lucide-react";
import { Html5Qrcode } from "html5-qrcode";
type Camara = { id: string; label: string };
type Visitante = {
  id_invitacion: number;
  nombre_visitante: string;
  vivienda: string;
  torre_bloque: string | null;
  residente_autoriza: string;
  fecha_vencimiento: string;
};
type RespuestaValidacion = {
  valido?: boolean;
  error?: string;
  invitacion?: Visitante;
};
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const SCANNER_ID = "nexoria-qr-reader";
export default function VisitorEntryPage() {
  const [visitor, setVisitor] = useState<Visitante | null>(null);
  const [cameras, setCameras] = useState<Camara[]>([]);
  const [selectedCamera, setSelectedCamera] = useState("");
  const [scanning, setScanning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [manualToken, setManualToken] = useState("");
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const tokenRef = useRef("");
  const readingRef = useRef(false);
  const mountedRef = useRef(true);
  const busyRef = useRef(false);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      readingRef.current = true;
      const scanner = scannerRef.current;
      scannerRef.current = null;
      if (scanner) {
        void scanner.stop().catch(() => {}).finally(() => {
          try { scanner.clear(); } catch {}
        });
      }
    };
  }, []);
  async function stopScanner() {
    const scanner = scannerRef.current;
    scannerRef.current = null;
    if (scanner) {
      try {
        await scanner.stop();
      } catch {}
      try {
        scanner.clear();
      } catch {}
    }
    if (mountedRef.current) setScanning(false);
  }
  async function loadCameras() {
    setError("");
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("La cámara requiere HTTPS o localhost y un navegador compatible.");
      }
      const devices = await Html5Qrcode.getCameras();
      if (!mountedRef.current) return;
      const available = devices.map((camera) => ({ id: camera.id, label: camera.label }));
      setCameras(available);
      if (!available.length) {
        setSelectedCamera("");
        setError("No se encontraron cámaras conectadas.");
        return;
      }
      setSelectedCamera((current) => available.some((camera) => camera.id === current) ? current : available[0].id);
    } catch {
      if (mountedRef.current) setError("No se pudieron detectar las cámaras. Revisa los permisos del navegador y la conexión USB.");
    }
  }
  async function validateToken(rawToken: string) {
    const token = rawToken.trim();
    if (busyRef.current) return;
    if (!/^[a-fA-F0-9]{64}$/.test(token)) {
      setError("El código QR no tiene el formato esperado de NEXORIA.");
      return;
    }
    busyRef.current = true;
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`${API_URL}/api/accesos/visitantes/validar-qr`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token })
      });
      const data: RespuestaValidacion = await response.json();
      if (!response.ok || !data.valido || !data.invitacion) {
        throw new Error(data.error || "No se pudo validar el código QR.");
      }
      if (!mountedRef.current) return;
      tokenRef.current = token;
      setVisitor(data.invitacion);
      setManualToken("");
    } catch (err) {
      if (mountedRef.current) setError(err instanceof Error ? err.message : "Error al validar el código QR.");
    } finally {
      busyRef.current = false;
      if (mountedRef.current) setLoading(false);
    }
  }
  async function startScanner() {
    if (!selectedCamera || scannerRef.current || loading) return;
    setError("");
    readingRef.current = false;
    const scanner = new Html5Qrcode(SCANNER_ID, { verbose: false });
    scannerRef.current = scanner;
    try {
      await scanner.start(selectedCamera, { fps: 10, qrbox: { width: 220, height: 220 } }, (decodedText) => {
        if (readingRef.current || !mountedRef.current) return;
        readingRef.current = true;
        void (async () => {
          await stopScanner();
          if (mountedRef.current) await validateToken(decodedText);
        })();
      }, () => {});
      if (!mountedRef.current || readingRef.current) {
        await stopScanner();
        return;
      }
      setScanning(true);
    } catch {
      await stopScanner();
      if (mountedRef.current) setError("No se pudo iniciar la cámara seleccionada. Revisa si otra aplicación la está utilizando.");
    }
  }
  async function handleEntry() {
    if (!visitor || !tokenRef.current || registering) return;
    setRegistering(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/api/accesos/visitantes/entrada`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: tokenRef.current })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "No se pudo registrar la entrada.");
      }
      if (!mountedRef.current) return;
      setMessage(`Entrada registrada correctamente para ${visitor.nombre_visitante}.`);
      setVisitor(null);
      tokenRef.current = "";
    } catch (err) {
      if (mountedRef.current) setError(err instanceof Error ? err.message : "Error al registrar la entrada.");
    } finally {
      if (mountedRef.current) setRegistering(false);
    }
  }
  async function resetScan() {
    readingRef.current = true;
    await stopScanner();
    tokenRef.current = "";
    setVisitor(null);
    setManualToken("");
    setError("");
    setMessage("");
    readingRef.current = false;
  }
  function formatDate(value: string) {
    return new Intl.DateTimeFormat("es-GT", {
      timeZone: "America/Guatemala",
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    }).format(new Date(value));
  }
  function formatTime(value: string) {
    return new Intl.DateTimeFormat("es-GT", {
      timeZone: "America/Guatemala",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    }).format(new Date(value));
  }
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/accesos" className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Entrada de visitante</h1>
            <p className="mt-1 text-sm text-slate-500">Escanea el código QR generado por el residente.</p>
          </div>
        </div>
        {message && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-700">{message}</div>}
        {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-medium text-red-700">{error}</div>}
        <div className={visitor ? "hidden" : "block"}>
          <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
              <QrCode size={38} />
            </div>
            <h2 className="mt-5 text-lg font-semibold text-slate-900">Escanear código QR</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">El código permitirá validar si el visitante fue autorizado y a qué vivienda se dirige.</p>
            <div className="mx-auto mt-6 max-w-lg space-y-4 text-left">
              <button type="button" onClick={() => void loadCameras()} disabled={scanning || loading} className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50">
                <Camera size={18} /> Detectar cámaras
              </button>
              {cameras.length > 0 && (
                <div>
                  <label htmlFor="camera-select" className="mb-2 block text-sm font-medium text-slate-700">Seleccionar cámara</label>
                  <select id="camera-select" value={selectedCamera} onChange={(e) => setSelectedCamera(e.target.value)} disabled={scanning || loading} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-slate-400">
                    {cameras.map((camera, index) => <option key={camera.id} value={camera.id}>{camera.label || `Cámara ${index + 1}`}</option>)}
                  </select>
                </div>
              )}
              <div className="overflow-hidden rounded-xl bg-slate-900">
                <div id={SCANNER_ID} className="w-full" />
                {!scanning && <p className="py-8 text-center text-sm text-slate-300">La vista previa aparecerá al iniciar la cámara.</p>}
              </div>
              {scanning ? (
                <button type="button" onClick={() => { readingRef.current = true; void stopScanner(); }} className="w-full rounded-xl border border-slate-200 px-6 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50">Detener cámara</button>
              ) : (
                <button type="button" onClick={() => void startScanner()} disabled={!selectedCamera || loading} className="w-full rounded-xl bg-slate-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300">Iniciar escaneo</button>
              )}
              <div className="border-t border-slate-100 pt-4">
                <label htmlFor="manual-token" className="mb-2 block text-sm font-medium text-slate-700">Token QR para pruebas</label>
                <input id="manual-token" type="text" value={manualToken} onChange={(e) => setManualToken(e.target.value)} maxLength={64} placeholder="Pegar token QR de prueba" disabled={scanning || loading} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-400" />
                <button type="button" onClick={() => void validateToken(manualToken)} disabled={scanning || loading || !manualToken.trim()} className="mt-3 w-full rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50">{loading ? "Validando QR..." : "Validar token de prueba"}</button>
              </div>
            </div>
          </section>
        </div>
        {visitor && (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 bg-emerald-50 px-6 py-4">
              <div className="flex items-center gap-3 text-emerald-700">
                <CheckCircle2 size={22} />
                <div>
                  <p className="font-semibold">Visita autorizada</p>
                  <p className="text-sm text-emerald-600">El código QR es válido.</p>
                </div>
              </div>
            </div>
            <div className="space-y-5 p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600"><UserRound size={22} /></div>
                <div>
                  <p className="text-sm text-slate-500">Visitante</p>
                  <h2 className="text-lg font-semibold text-slate-900">{visitor.nombre_visitante}</h2>
                </div>
              </div>
              <div className="grid gap-4 border-t border-slate-100 pt-5 md:grid-cols-2">
                <InfoItem icon={<UserRound size={18} />} label="Visita a" value={visitor.residente_autoriza} />
                <InfoItem icon={<Home size={18} />} label="Vivienda" value={`${visitor.vivienda}${visitor.torre_bloque ? ` (${visitor.torre_bloque})` : ""}`} />
                <InfoItem icon={<CalendarDays size={18} />} label="Fecha de vencimiento" value={formatDate(visitor.fecha_vencimiento)} />
                <InfoItem icon={<Clock3 size={18} />} label="Válido hasta" value={formatTime(visitor.fecha_vencimiento)} />
              </div>
              <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => void resetScan()} disabled={registering} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50">Escanear otro QR</button>
                <button type="button" onClick={() => void handleEntry()} disabled={registering} className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50">{registering ? "Registrando..." : "Registrar entrada"}</button>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
function InfoItem({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <div className="mt-0.5 text-slate-400">{icon}</div>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-0.5 font-medium text-slate-800">{value}</p>
      </div>
    </div>
  );
}