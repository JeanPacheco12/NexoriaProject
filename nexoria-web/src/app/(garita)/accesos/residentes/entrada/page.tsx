
"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Camera, CameraOff, Car, ScanLine, Search, UserRound } from "lucide-react";
import Link from "next/link";
type Residente = {
  id_residente: number;
  nombre_residente: string;
  id_apartamento: number;
  vivienda: string;
  torre_bloque: string | null;
  tipo_propiedad?: string;
  tipo_residente: string;
  tiene_entrada_activa: boolean;
  placa?: string;
  marca?: string | null;
  modelo?: string | null;
  color?: string | null;
};
type Reconocimiento = {
  reconocida: boolean;
  placa: string;
  confianza: number;
  vehiculo_registrado: boolean;
  coincidencias: Residente[];
};
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
export default function ResidentEntryPage() {
  const [search, setSearch] = useState("");
  const [residents, setResidents] = useState<Residente[]>([]);
  const [loading, setLoading] = useState(false);
  const [registering, setRegistering] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [cameraReady, setCameraReady] = useState(false);
  const [recognizing, setRecognizing] = useState(false);
  const [plateResult, setPlateResult] = useState<Reconocimiento | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  useEffect(() => {
    const query = search.trim();
    if (!query) {
      setResidents([]);
      setLoading(false);
      setError("");
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_URL}/api/accesos/residentes/buscar?q=${encodeURIComponent(query)}`, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal
        });
        if (!response.ok) {
          throw new Error("No se pudieron consultar los residentes.");
        }
        const data = await response.json();
        if (!controller.signal.aborted) {
          setResidents(Array.isArray(data.residentes) ? data.residentes : []);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        setResidents([]);
        setError(err instanceof Error ? err.message : "Error al buscar residentes.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 350);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [search]);
  useEffect(() => {
    if (!cameraOpen) return;
    let cancelled = false;
    setCameraReady(false);
    setCameraError("");
    async function startCamera() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Tu navegador no permite acceder a la cámara.");
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: "environment",
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        if (!cancelled) setCameraReady(true);
      } catch (err) {
        if (!cancelled) {
          setCameraError(err instanceof Error ? err.message : "No se pudo abrir la cámara.");
          setCameraReady(false);
        }
      }
    }
    void startCamera();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setCameraReady(false);
    };
  }, [cameraOpen]);
  async function handleRecognize() {
    const video = videoRef.current;
    if (!video || !cameraReady || recognizing || !video.videoWidth || !video.videoHeight) return;
    setRecognizing(true);
    setMessage("");
    setError("");
    setCameraError("");
    setPlateResult(null);
    try {
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 960 / video.videoWidth);
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);
      const context = canvas.getContext("2d");
      if (!context) throw new Error("No se pudo capturar la imagen.");
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const image = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, "image/jpeg", 0.85);
      });
      if (!image) throw new Error("No se pudo generar la fotografía.");
      if (image.size > 2 * 1024 * 1024) {
        throw new Error("La imagen supera el tamaño máximo de 2 MB.");
      }
      const response = await fetch(`${API_URL}/api/accesos/vehiculos/reconocer-placa`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "image/jpeg" },
        body: image
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "No se pudo reconocer la placa.");
      }
      const result: Reconocimiento = {
        reconocida: Boolean(data.reconocida),
        placa: String(data.placa || ""),
        confianza: Number(data.confianza || 0),
        vehiculo_registrado: Boolean(data.vehiculo_registrado),
        coincidencias: Array.isArray(data.coincidencias) ? data.coincidencias : []
      };
      setPlateResult(result);
      if (result.vehiculo_registrado && result.coincidencias.length > 0) {
        setMessage(`Placa ${result.placa} reconocida. Verifica el residente antes de registrar su entrada.`);
      } else {
        setError(`Se reconoció la placa ${result.placa}, pero no encontramos un vehículo activo asociado en este condominio.`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al reconocer la placa.");
    } finally {
      setRecognizing(false);
    }
  }
  async function handleEntry(resident: Residente) {
    if (registering !== null || resident.tiene_entrada_activa) return;
    setRegistering(resident.id_residente);
    setMessage("");
    setError("");
    try {
      const response = await fetch(`${API_URL}/api/accesos/residentes/entrada`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          id_residente: resident.id_residente,
          id_apartamento: resident.id_apartamento
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "No se pudo registrar la entrada.");
      }
      setResidents((current) => current.map((item) =>
        item.id_residente === resident.id_residente
          ? { ...item, tiene_entrada_activa: true }
          : item
      ));
      setPlateResult((current) => current ? {
        ...current,
        coincidencias: current.coincidencias.map((item) =>
          item.id_residente === resident.id_residente
            ? { ...item, tiene_entrada_activa: true }
            : item
        )
      } : null);
      setMessage(`Entrada registrada correctamente para ${resident.nombre_residente}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al registrar la entrada.");
    } finally {
      setRegistering(null);
    }
  }
  function formatProperty(resident: Residente) {
    const tipo = resident.tipo_propiedad === "CASA"
      ? "Casa"
      : resident.tipo_propiedad === "APARTAMENTO"
        ? "Apartamento"
        : "Propiedad";
    return `${tipo} ${resident.vivienda}${resident.torre_bloque ? ` (${resident.torre_bloque})` : ""}`;
  }
  const showingPlateResult = plateResult !== null;
  const displayedResidents = showingPlateResult ? plateResult.coincidencias : residents;
  const searching = !showingPlateResult && loading;
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/accesos" className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Entrada de residente</h1>
            <p className="mt-1 text-sm text-slate-500">Busca al residente por nombre o número de vivienda.</p>
          </div>
        </div>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="relative">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por nombre o vivienda..."
              value={search}
              maxLength={100}
              onChange={(e) => {
                setSearch(e.target.value);
                setPlateResult(null);
                setMessage("");
                setError("");
              }}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
            />
          </div>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">Reconocimiento de placa</h2>
              <p className="mt-1 text-sm text-slate-500">
                Utiliza la webcam para identificar el vehículo de un residente.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setCameraOpen(!cameraOpen);
                setCameraError("");
              }}
              disabled={recognizing}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              {cameraOpen ? <CameraOff size={18} /> : <Camera size={18} />}
              {cameraOpen ? "Cerrar cámara" : "Abrir cámara"}
            </button>
          </div>
          {cameraOpen && (
            <div className="mt-5 space-y-4">
              <div className="overflow-hidden rounded-xl bg-slate-900">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="aspect-video w-full object-contain"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handleRecognize()}
                  disabled={!cameraReady || recognizing}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  <ScanLine size={18} />
                  {recognizing ? "Reconociendo placa..." : "Capturar y reconocer placa"}
                </button>
                <span className="text-sm text-slate-500">
                  {recognizing ? "Consultando Amazon Rekognition..." : cameraReady ? "Cámara lista para capturar" : "Preparando cámara..."}
                </span>
              </div>
            </div>
          )}
          {cameraError && (
            <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {cameraError}
            </div>
          )}
          {plateResult && (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm text-slate-500">Placa reconocida:</span>
                <span className="font-semibold text-slate-900">{plateResult.placa}</span>
                <span className="text-sm text-slate-500">
                  Confianza: {plateResult.confianza.toFixed(2)}%
                </span>
              </div>
            </div>
          )}
        </section>
        {message && (
          <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-700">
            {message}
          </div>
        )}
        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Residentes</h2>
            <span className="text-sm text-slate-500">
              {searching ? "Buscando..." : `${displayedResidents.length} resultado${displayedResidents.length !== 1 ? "s" : ""}`}
            </span>
          </div>
          {!searching && displayedResidents.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <Search size={32} className="mx-auto mb-3 text-slate-300" />
              <p className="font-medium text-slate-700">
                {showingPlateResult ? "No encontramos residentes asociados" : search.trim() ? "No encontramos residentes" : "Busca un residente"}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {showingPlateResult
                  ? "Puedes intentar otra captura o utilizar la búsqueda manual."
                  : search.trim()
                    ? "Intenta buscar con otro nombre o número de vivienda."
                    : "Ingresa un nombre o número de vivienda para comenzar."}
              </p>
            </div>
          ) : (
            !searching && displayedResidents.map((resident) => (
              <div
                key={`${resident.id_residente}-${resident.id_apartamento}`}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:flex-row md:items-center md:justify-between"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                    <UserRound size={22} />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900">{resident.nombre_residente}</h3>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">Residente</span>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${resident.tiene_entrada_activa ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>
                        {resident.tiene_entrada_activa ? "Dentro" : "Sin entrada activa"}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">{formatProperty(resident)}</p>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <Car size={16} className="text-slate-400" />
                        <span>
                          {resident.marca || resident.modelo
                            ? [resident.marca, resident.modelo].filter(Boolean).join(" ")
                            : "Vehículo no consultado"}
                        </span>
                      </div>
                      <span className="font-medium">{resident.placa ? `Placa ${resident.placa}` : "Placa pendiente"}</span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleEntry(resident)}
                  disabled={resident.tiene_entrada_activa || registering !== null}
                  className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  {registering === resident.id_residente
                    ? "Registrando..."
                    : resident.tiene_entrada_activa
                      ? "Ya se encuentra dentro"
                      : "Registrar entrada"}
                </button>
              </div>
            ))
          )}
          {searching && (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500">
              Consultando residentes...
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
