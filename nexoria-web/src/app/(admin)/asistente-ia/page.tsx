
"use client";
import { useEffect, useRef, useState } from "react";
import {
  Bot,
  Sparkles,
  Send,
  Plus,
  UserRound,
  Loader2,
  AlertCircle,
  MessageSquareText,
} from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type Mensaje = {
  id: number;
  role: "user" | "model";
  text: string;
};
type HistorialAPI = {
  role: "user" | "model";
  text: string;
};
const sugerencias = [
  "¿Cómo puedo mejorar la administración del condominio?",
  "¿Qué recomiendas para gestionar incidencias?",
  "¿Cómo puedo mejorar la cobranza de cuotas?",
  "¿Cómo organizar mejor las reservaciones de amenidades?",
];
export default function AsistenteIAPage() {
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [pregunta, setPregunta] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const siguienteId = useRef(1);
  const finMensajesRef = useRef<HTMLDivElement>(null);
  const solicitudRef = useRef<AbortController | null>(null);
  const sesionRef = useRef(0);
  const ocupadoRef = useRef(false);
  useEffect(() => {
    finMensajesRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [mensajes, enviando]);
  useEffect(() => {
    return () => {
      solicitudRef.current?.abort();
      sesionRef.current += 1;
    };
  }, []);
  function nuevaConversacion() {
    solicitudRef.current?.abort();
    solicitudRef.current = null;
    sesionRef.current += 1;
    ocupadoRef.current = false;
    setMensajes([]);
    setPregunta("");
    setError("");
    setEnviando(false);
  }
  async function enviarMensaje(texto?: string) {
    const contenido = (texto ?? pregunta).trim();
    if (!contenido || ocupadoRef.current || contenido.length > 1000) return;
    ocupadoRef.current = true;
    const sesionActual = sesionRef.current;
    const controller = new AbortController();
    solicitudRef.current = controller;
    const historial: HistorialAPI[] = mensajes
      .slice(-10)
      .map((mensaje) => ({ role: mensaje.role, text: mensaje.text.slice(0, 2000) }));
    const mensajeUsuario: Mensaje = {
      id: siguienteId.current++,
      role: "user",
      text: contenido,
    };
    setMensajes((actuales) => [...actuales, mensajeUsuario]);
    setPregunta("");
    setError("");
    setEnviando(true);
    try {
      const respuesta = await fetch(`${API_URL}/api/admin/asistente-ia`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mensaje: contenido,
          historial,
        }),
        signal: controller.signal,
      });
      const datos = await respuesta.json();
      if (!respuesta.ok) {
        throw new Error(datos.error || "No se pudo consultar el asistente.");
      }
      if (typeof datos.respuesta !== "string" || !datos.respuesta.trim()) {
        throw new Error("El asistente devolvió una respuesta inválida.");
      }
      if (sesionActual !== sesionRef.current || controller.signal.aborted) return;
      setMensajes((actuales) => [
        ...actuales,
        {
          id: siguienteId.current++,
          role: "model",
          text: datos.respuesta.trim(),
        },
      ]);
    } catch (err) {
      if (sesionActual !== sesionRef.current || controller.signal.aborted) return;
      setError(err instanceof Error ? err.message : "No se pudo obtener una respuesta.");
    } finally {
      if (sesionActual === sesionRef.current) {
        ocupadoRef.current = false;
        solicitudRef.current = null;
        setEnviando(false);
      }
    }
  }
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
              Asistente IA
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
              <Sparkles size={13} />
              Vertex AI
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-500">
            Consulta recomendaciones y recibe orientación para administrar tu condominio.
          </p>
        </div>
        <button
          type="button"
          onClick={nuevaConversacion}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <Plus size={18} />
          Nueva conversación
        </button>
      </div>
      <section className="flex h-[min(72vh,760px)] min-h-[490px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Bot size={23} />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Asistente virtual NEXORIA</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Impulsado por Google Vertex AI y Gemini
            </p>
          </div>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto bg-slate-50/40 px-4 py-6 sm:px-6" aria-live="polite">
          {mensajes.length === 0 ? (
            <div className="flex min-h-full flex-col items-center justify-center py-8 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Sparkles size={30} />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-slate-900">
                ¿En qué puedo ayudarte?
              </h3>
              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                Pregúntame sobre la administración de tu condominio, incidencias, finanzas, amenidades o procesos administrativos.
              </p>
              <div className="mt-7 grid w-full max-w-2xl gap-3 sm:grid-cols-2">
                {sugerencias.map((sugerencia) => (
                  <button
                    key={sugerencia}
                    type="button"
                    onClick={() => void enviarMensaje(sugerencia)}
                    disabled={enviando}
                    className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left text-sm leading-5 text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 disabled:opacity-50"
                  >
                    <MessageSquareText size={18} className="mt-0.5 shrink-0 text-blue-600" />
                    {sugerencia}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {mensajes.map((mensaje) => (
                <div
                  key={mensaje.id}
                  className={`flex items-start gap-3 ${
                    mensaje.role === "user" ? "flex-row-reverse" : ""
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      mensaje.role === "user"
                        ? "bg-slate-200 text-slate-600"
                        : "bg-blue-50 text-blue-600"
                    }`}
                  >
                    {mensaje.role === "user" ? <UserRound size={18} /> : <Bot size={19} />}
                  </div>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 sm:max-w-[75%] ${
                      mensaje.role === "user"
                        ? "bg-blue-600 text-white"
                        : "border border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{mensaje.text}</p>
                  </div>
                </div>
              ))}
              {enviando && (
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Bot size={19} />
                  </div>
                  <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
                    <Loader2 size={17} className="animate-spin text-blue-600" />
                    Gemini está preparando una respuesta...
                  </div>
                </div>
              )}
            </>
          )}
          <div ref={finMensajesRef} />
        </div>
        {error && (
          <div role="alert" className="flex items-start gap-2 border-t border-red-100 bg-red-50 px-5 py-3 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void enviarMensaje();
          }}
          className="border-t border-slate-100 bg-white px-4 py-4 sm:px-6"
        >
          <div className="flex items-end gap-3">
            <textarea
              value={pregunta}
              onChange={(event) => setPregunta(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  void enviarMensaje();
                }
              }}
              maxLength={1000}
              rows={2}
              disabled={enviando}
              placeholder="Escribe tu pregunta para el asistente..."
              className="max-h-36 min-h-14 flex-1 resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 disabled:bg-slate-50"
              aria-label="Mensaje para el asistente"
            />
            <button
              type="submit"
              disabled={enviando || !pregunta.trim()}
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Enviar mensaje"
            >
              {enviando ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-400">
              Enter para enviar · Shift + Enter para nueva línea
            </p>
            <p className="text-xs text-slate-400">
              {pregunta.length}/1000
            </p>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Las respuestas son orientativas. El asistente no modifica registros ni realiza operaciones administrativas.
          </p>
        </form>
      </section>
    </main>
  );
}
