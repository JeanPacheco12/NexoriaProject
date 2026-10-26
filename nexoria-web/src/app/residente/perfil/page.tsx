'use client';

import { useRouter } from 'next/navigation';
import { KeyRound, LogOut, Mail, Phone, User } from 'lucide-react';

const RESIDENT = {
  name: 'Juan Pérez',
  email: 'juan.perez@nexoria.com',
  apartment: 'Apartamento 402',
  phone: '+57 300 123 4567',
};

export default function ResidentePerfilPage() {
  const router = useRouter();

  const handleLogout = () => {
    // TODO: con tu cliente centralizado (apiFetch / apiClient) invoca el logout:
    // await apiFetch('/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  return (
    <>
      <header className="bg-gradient-to-br from-blue-600 to-blue-500 px-5 pb-8 pt-8 text-white">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/20 text-2xl font-bold text-white">
            JP
          </div>
          <h1 className="mt-3 text-2xl font-bold">{RESIDENT.name}</h1>
          <p className="mt-1 text-sm text-blue-100">{RESIDENT.email}</p>
          <span className="mt-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
            Residente
          </span>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[430px] space-y-4 px-4 pt-6">
        {/* Datos del residente */}
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Información del residente</h2>
          <div className="mt-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                <User className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Nombre</p>
                <p className="text-sm font-semibold text-slate-900">{RESIDENT.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Correo</p>
                <p className="text-sm font-semibold text-slate-900">{RESIDENT.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Apartamento</p>
                <p className="text-sm font-semibold text-slate-900">{RESIDENT.apartment}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Teléfono</p>
                <p className="text-sm font-semibold text-slate-900">{RESIDENT.phone}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Botón de cerrar sesión */}
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-rose-50 py-3.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-100"
        >
          <LogOut className="h-4 w-4" />
          Cerrar sesión
        </button>
      </div>
    </>
  );
}