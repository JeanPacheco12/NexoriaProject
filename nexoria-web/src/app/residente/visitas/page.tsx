
'use client';

import { useState } from 'react';
import { DoorOpen, QrCode, ShieldCheck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { apiFetch } from '@/lib/apiClient';

interface VisitaResponse {
  codigo_qr?: string;
  visita?: {
    codigo_qr?: string;
  };
  error?: string;
  mensaje?: string;
}

export default function ResidenteVisitasPage() {
  const [qrCode, setQrCode] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState(false);

  const generateQrCode = async () => {
    setIsGenerating(true);
    setMensaje('');
    setError(false);

    try {
      const codigoGenerado = `NEX-${crypto.randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}`;

      const res = await apiFetch('/api/residente/visitas', {
        method: 'POST',
        body: JSON.stringify({
          codigo_qr: codigoGenerado,
          observaciones: 'Visita autorizada desde PWA Residente',
        }),
      });

      const data: VisitaResponse = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || data.mensaje || 'No se pudo registrar la visita');
      }

      const codigoConfirmado =
        data.codigo_qr || data.visita?.codigo_qr;

      if (!codigoConfirmado) {
        throw new Error('El servidor no devolvió un código QR confirmado');
      }

      setQrCode(codigoConfirmado);
      setMensaje('Código de visita registrado correctamente');
    } catch (err) {
      console.error('Error generando QR:', err);
      setMensaje(err instanceof Error ? err.message : 'Error de conexión');
      setError(true);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      <header className="bg-gradient-to-br from-blue-600 to-blue-500 px-5 pb-8 pt-8 text-white">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-white/15 p-3">
            <DoorOpen className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Visitas</h1>
            <p className="text-sm text-blue-100">
              Genera códigos QR para visitantes
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[430px] space-y-6 px-4 pt-6">
        <div className="rounded-3xl bg-white p-6 text-center shadow-sm">
          <div className="mx-auto flex aspect-square w-48 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50">
            {qrCode ? (
              <QRCodeSVG
                value={qrCode}
                size={165}
                level="H"
                marginSize={1}
              />
            ) : (
              <QrCode className="h-28 w-28 text-blue-600" />
            )}
          </div>

          <p className="mt-4 text-xs font-medium uppercase tracking-widest text-slate-400">
            {qrCode ? 'Código de visita registrado' : 'Nuevo código de visita'}
          </p>

          <p className="mt-1 break-all text-lg font-bold tracking-wider text-slate-900">
            {qrCode || 'Sin código generado'}
          </p>

          {mensaje && (
            <p className={`mt-3 rounded-xl px-3 py-2 text-xs font-semibold ${
              error
                ? 'bg-rose-50 text-rose-600'
                : 'bg-emerald-50 text-emerald-600'
            }`}>
              {mensaje}
            </p>
          )}

          {qrCode && !error && (
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-emerald-600">
              <ShieldCheck className="h-4 w-4" />
              Código registrado en NEXORIA
            </div>
          )}

          <button
            type="button"
            onClick={generateQrCode}
            disabled={isGenerating}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            <QrCode className={`h-4 w-4 ${isGenerating ? 'animate-pulse' : ''}`} />
            {isGenerating ? 'Guardando en la nube...' : 'Generar nuevo código QR'}
          </button>
        </div>
      </div>
    </>
  );
}
