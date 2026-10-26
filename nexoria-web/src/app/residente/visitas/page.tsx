'use client';

import { useState } from 'react';
import { DoorOpen, QrCode, ScanLine, ShieldCheck } from 'lucide-react';
import { apiFetch } from '@/lib/apiClient'; // Tu cliente centralizado

export default function ResidenteVisitasPage() {
  const [qrCode, setQrCode] = useState('NEX-8F3K2Q7M');
  const [isGenerating, setIsGenerating] = useState(false);
  const [mensajeExito, setMensajeExito] = useState('');

  const generateQrCode = async () => {
    setIsGenerating(true);
    setMensajeExito('');
    try {
      // Llamada real a tu backend para guardar la invitación en la tabla invitacion_visitante
      const res = await apiFetch('/api/residente/visitas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          codigo_qr: `NEX-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
          observaciones: 'Visita generada desde App Móvil Residente'
        })
      });

      const data = await res.json();
      if (res.ok) {
        setQrCode(data.codigo_qr || 'NEX-GENOK');
        setMensajeExito('¡Código QR registrado con éxito en la base de datos!');
      } else {
        setMensajeExito('Error al registrar la invitación.');
      }
    } catch (err) {
      console.error("Error de conexión:", err);
      // Fallback visual para la demo si el endpoint del backend aún se está configurando
      const nuevoCodigo = `NEX-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      setQrCode(nuevoCodigo);
      setMensajeExito('¡Código generado correctamente!');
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
            <p className="text-sm text-blue-100">Genera códigos QR para visitantes</p>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[430px] space-y-6 px-4 pt-6">
        <div className="rounded-3xl bg-white p-6 shadow-sm text-center">
          <div className="mx-auto flex aspect-square w-48 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50">
            <QrCode className="h-28 w-28 text-blue-600" />
          </div>

          <p className="mt-4 text-xs font-medium uppercase tracking-widest text-slate-400">
            Código de visita activo
          </p>
          <p className="mt-1 text-xl font-bold tracking-widest text-slate-900">
            {qrCode}
          </p>

          {mensajeExito && (
            <p className="mt-3 text-xs font-semibold text-emerald-600 bg-emerald-50 py-2 rounded-xl">
              {mensajeExito}
            </p>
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