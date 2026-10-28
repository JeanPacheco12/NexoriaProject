
"use client";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { QRCodeCanvas } from "qrcode.react";
import { ArrowLeft, QrCode, UserRound, Clock3, ShieldCheck, Download, Share2, LoaderCircle, AlertCircle, CheckCircle2, Plus, House } from "lucide-react";
const API_URL = process.env.NEXT_PUBLIC_API_URL;
type Invitacion = {
  id_invitacion: number;
  nombre_visitante: string;
  codigo_qr: string;
  fecha_vencimiento_estimada: number;
};
export default function VisitasPage() {
  const router = useRouter();
  const qrRef = useRef<HTMLDivElement>(null);
  const [verificando, setVerificando] = useState(true);
  const [autorizado, setAutorizado] = useState(false);
  const [nombreVisitante, setNombreVisitante] = useState("");
  const [generando, setGenerando] = useState(false);
  const [invitacion, setInvitacion] = useState<Invitacion | null>(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const verificarSesion = useCallback(async () => {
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
      if (!response.ok) throw new Error("No se pudo verificar la sesión");
      const data = await response.json();
      if (data.usuario?.rol_usuario !== "RESIDENTE") {
        setError("Esta sección es exclusiva para residentes.");
        return;
      }
      setAutorizado(true);
    } catch (err) {
      console.error("Error al verificar sesión:", err);
      setError("No fue posible verificar tu sesión.");
    } finally {
      setVerificando(false);
    }
  }, [router]);
  useEffect(() => {
    void verificarSesion();
  }, [verificarSesion]);
  const generarInvitacion = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (generando || invitacion) return;
    const nombre = nombreVisitante.trim();
    if (!nombre) {
      setError("Ingresá el nombre del visitante.");
      return;
    }
    setGenerando(true);
    setError("");
    setMensaje("");
    try {
      if (!API_URL) throw new Error("API no configurada");
      const response = await fetch(`${API_URL}/api/residente/visitas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ nombre_visitante: nombre })
      });
      const data = await response.json();
      if (response.status === 401) {
        router.replace("/login");
        return;
      }
      if (!response.ok) {
        setError(data.error || "No se pudo generar la invitación.");
        return;
      }
      if (typeof data.codigo_qr !== "string" || !/^[a-fA-F0-9]{64}$/.test(data.codigo_qr) || !Number.isInteger(data.id_invitacion)) {
        setError("El servidor no devolvió una invitación válida.");
        return;
      }
      setInvitacion({
        id_invitacion: data.id_invitacion,
        nombre_visitante: nombre,
        codigo_qr: data.codigo_qr,
        fecha_vencimiento_estimada: Date.now() + 12 * 60 * 60 * 1000
      });
      setMensaje("Invitación creada correctamente.");
    } catch (err) {
      console.error("Error al generar QR:", err);
      setError("No fue posible conectar con el servidor. Verificá si la invitación se creó antes de intentarlo nuevamente.");
    } finally {
      setGenerando(false);
    }
  };
  const obtenerImagen = async (): Promise<File> => {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) throw new Error("Código QR no disponible");
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((resultado) => resultado ? resolve(resultado) : reject(new Error("No se pudo generar la imagen")), "image/png");
    });
    return new File([blob], `NEXORIA-QR-${invitacion?.id_invitacion}.png`, { type: "image/png" });
  };
  const descargarQR = async () => {
    try {
      const archivo = await obtenerImagen();
      const url = URL.createObjectURL(archivo);
      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = archivo.name;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMensaje("Código QR preparado para descargar.");
      setError("");
    } catch {
      setError("No fue posible descargar el código QR.");
    }
  };
  const compartirQR = async () => {
    if (!invitacion) return;
    try {
      const archivo = await obtenerImagen();
      if (navigator.share && navigator.canShare?.({ files: [archivo] })) {
        await navigator.share({
          title: "Invitación NEXORIA",
          text: `Invitación de acceso para ${invitacion.nombre_visitante}. Presentá este QR en Garita.`,
          files: [archivo]
        });
        setError("");
      } else {
        await descargarQR();
        setMensaje("Tu navegador no permite compartir la imagen directamente. Podés descargarla y enviarla.");
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      setError("No fue posible compartir el código QR.");
    }
  };
  const nuevaInvitacion = () => {
    setInvitacion(null);
    setNombreVisitante("");
    setError("");
    setMensaje("");
  };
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
          <button onClick={() => router.replace("/login")} className="mt-5 w-full rounded-xl bg-blue-950 py-3 font-semibold text-white">Ir al login</button>
        </div>
      </main>
    );
  }
  return (
    <main className="min-h-dvh bg-slate-50 pb-[calc(6rem+env(safe-area-inset-bottom))]">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => router.push("/home")} aria-label="Volver al inicio" className="rounded-xl p-2 text-slate-700 hover:bg-slate-100">
              <ArrowLeft size={21} />
            </button>
            <Image src="/images/nexoria-logo.png" alt="NEXORIA" width={43} height={43} className="h-10 w-10 object-contain" />
            <div>
              <h1 className="font-bold text-slate-900">Visitantes</h1>
              <p className="text-xs text-slate-500">NEXORIA Residentes</p>
            </div>
          </div>
          <QrCode size={23} className="text-blue-900" />
        </div>
      </header>
      <div className="mx-auto max-w-2xl space-y-5 px-4 py-6 sm:px-6">
        <section className="rounded-3xl bg-gradient-to-br from-blue-950 to-blue-700 p-6 text-white">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
            <QrCode size={25} />
          </div>
          <h2 className="text-2xl font-extrabold">Acceso de visitantes</h2>
          <p className="mt-2 text-sm leading-6 text-blue-100">Autorizá una visita y generá su código QR para presentarlo en Garita.</p>
        </section>
        {error && (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}
        {mensaje && (
          <div role="status" className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <CheckCircle2 size={19} className="shrink-0" />
            <p>{mensaje}</p>
          </div>
        )}
        {!invitacion ? (
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-slate-900">Nueva invitación</h3>
              <p className="mt-1 text-sm text-slate-500">Ingresá los datos de la persona que visitará tu propiedad.</p>
            </div>
            <form onSubmit={generarInvitacion} className="space-y-6">
              <div>
                <label htmlFor="nombre_visitante" className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <UserRound size={17} /> Nombre del visitante
                </label>
                <input
                  id="nombre_visitante"
                  type="text"
                  autoComplete="off"
                  maxLength={120}
                  required
                  value={nombreVisitante}
                  onChange={(e) => setNombreVisitante(e.target.value)}
                  placeholder="Ej. Juan Pérez"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <div className="flex items-start gap-3 rounded-2xl bg-blue-50 p-4">
                <Clock3 size={21} className="mt-0.5 shrink-0 text-blue-800" />
                <div>
                  <p className="text-sm font-semibold text-blue-950">Vigencia de 12 horas</p>
                  <p className="mt-1 text-xs leading-5 text-blue-800">El código será válido durante 12 horas desde su creación, salvo que se utilice antes.</p>
                </div>
              </div>
              <button type="submit" disabled={generando} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-950 px-4 py-4 text-sm font-bold text-white transition hover:bg-blue-800 disabled:opacity-60">
                {generando ? <LoaderCircle size={19} className="animate-spin" /> : <QrCode size={19} />}
                {generando ? "Generando invitación..." : "Generar código QR"}
              </button>
            </form>
          </section>
        ) : (
          <section className="rounded-3xl border border-slate-200 bg-white p-5 text-center shadow-sm sm:p-8">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <ShieldCheck size={25} />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Invitación generada</h3>
            <p className="mt-2 break-words text-sm font-semibold text-slate-700">{invitacion.nombre_visitante}</p>
            <div ref={qrRef} className="mx-auto my-6 flex w-fit max-w-full items-center justify-center rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <QRCodeCanvas value={invitacion.codigo_qr} size={220} level="M" marginSize={2} />
            </div>
            <p className="text-xs text-slate-500">Invitación #{invitacion.id_invitacion}</p>
            <p className="mt-2 flex items-center justify-center gap-2 text-sm font-medium text-slate-700">
              <Clock3 size={16} /> Vence aproximadamente: {new Date(invitacion.fecha_vencimiento_estimada).toLocaleString("es-GT", { dateStyle: "short", timeStyle: "short" })}
            </p>
            <p className="mx-auto mt-4 max-w-sm text-xs leading-5 text-slate-500">Este código permite una sola entrada. Al confirmar el ingreso en Garita, ya no podrá utilizarse nuevamente.</p>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button onClick={() => void compartirQR()} className="flex items-center justify-center gap-2 rounded-xl bg-blue-950 px-4 py-3.5 text-sm font-semibold text-white">
                <Share2 size={18} /> Compartir QR
              </button>
              <button onClick={() => void descargarQR()} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3.5 text-sm font-semibold text-slate-800">
                <Download size={18} /> Descargar imagen
              </button>
            </div>
            <button onClick={nuevaInvitacion} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-800">
              <Plus size={17} /> Generar otra invitación
            </button>
          </section>
        )}
        <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <ShieldCheck size={20} className="mt-0.5 shrink-0 text-blue-900" />
          <p className="text-xs leading-5 text-slate-600">Por seguridad, el código no se almacena en este dispositivo. Compartilo o descargalo antes de salir de esta pantalla. Si cerrás la página, no podrás recuperar este mismo QR.</p>
        </div>
      </div>
      <nav aria-label="Navegación principal" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(15,23,42,0.05)] backdrop-blur-md">
        <div className="mx-auto grid max-w-xl grid-cols-2 px-3 py-2">
          <button onClick={() => router.push("/home")} className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-xs text-slate-500">
            <House size={22} /> Inicio
          </button>
          <div aria-current="page" className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl bg-blue-50 text-xs font-bold text-blue-900">
            <QrCode size={22} /> Visitas
          </div>
        </div>
      </nav>
    </main>
  );
}
