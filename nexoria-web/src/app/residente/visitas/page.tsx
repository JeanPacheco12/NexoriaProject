'use client';

import { useState } from 'react';
import { DoorOpen, QrCode, ScanLine, ShieldCheck } from 'lucide-react';

const INITIAL_QR = 'NEX-8F3K2Q7M';

export default function ResidenteVisitasPage() {
  const [qrCode, setQrCode] = useState(INITIAL_QR);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateQrCode = () => {
    setIsGenerating(true);
    // TODO: integrar con tu backend vía apiFetch:
    // const res = await apiFetch('/visits/qr', { method: 'POST' });
    // const { code } = await res.json();
    setTimeout(() => {
      setQrCode(`NEX-${Math.random().toString(36).slice(2, 8).toUpperCase()}`);
      setIsGenerating(false);
    }, 1200);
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
        {/* Tarjeta del QR */}
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="mx-auto flex aspect-square w-56 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50">
            <QrCode className="h-32 w-32 text-slate-400" />
          </div>

          <p className="mt-5 text-center text-xs font-medium uppercase tracking-widest text-slate-400">
            Código de visita
          </p>
          <p className="mt-1 text-center text-xl font-bold tracking-widest text-slate-900">
            {qrCode}
          </p>

          <button
            type="button"
            onClick={generateQrCode}
            disabled={isGenerating}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <QrCode className={`h-4 w-4 ${isGenerating ? 'animate-pulse' : ''}`} />
            {isGenerating ? 'Generando código...' : 'Generar nuevo código QR'}
          </button>
        </div>

        {/* Instrucciones */}
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">¿Cómo funciona?</h2>
          <ul className="mt-4 space-y-3">
            <li className="flex items-center gap-3 text-sm text-slate-600">
              <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
                <QrCode className="h-4 w-4" />
              </div>
              Genera el código QR desde el panel del residente.
            </li>
            <li className="flex items-center gap-3 text-sm text-slate-600">
              <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
                <ScanLine className="h-4 w-4" />
              </div>
              Entrega el código al visitante para su registro.
            </li>
            <li className="flex items-center gap-3 text-sm text-slate-600">
              <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
                <ShieldCheck className="h-4 w-4" />
              </div>
              El visitante lo escanea en la garita.
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}