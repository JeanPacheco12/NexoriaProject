
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, LogOut, Mail, Phone, User } from 'lucide-react';
import { apiFetch } from '@/lib/apiClient';

interface Residente {
  id_usuario?: number;
  nombre?: string;
  apellido?: string;
  correo?: string;
  telefono?: string;
  numero_identificador?: string;
  apartamento?: string;
  rol_usuario?: string;
}

export default function ResidentePerfilPage() {
  const router = useRouter();
  const [resident, setResident] = useState<Residente | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await apiFetch('/api/auth/me');
        if (!res.ok) {
          router.replace('/login');
          return;
        }
        const data = await res.json();
        const usuario: Residente = data.usuario ?? data;

        if (usuario.rol_usuario !== 'RESIDENTE') {
          router.replace('/login');
          return;
        }

        setResident(usuario);
      } catch (error) {
        console.error('Error cargando perfil:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [router]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      const res = await apiFetch('/api/auth/logout', {
        method: 'POST',
      });
      if (!res.ok) throw new Error('No se pudo cerrar sesión');
      router.replace('/login');
      router.refresh();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
      alert('No se pudo cerrar la sesión.');
      setLoggingOut(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-500">
        Cargando perfil...
      </div>
    );
  }

  if (!resident) {
    return (
      <div className="p-8 text-center text-slate-500">
        No se pudo cargar el perfil.
      </div>
    );
  }

  const fullName =
    [resident.nombre, resident.apellido].filter(Boolean).join(' ') ||
    'Residente';

  const initials =
    [resident.nombre, resident.apellido]
      .filter(Boolean)
      .map((part) => part!.charAt(0))
      .join('')
      .toUpperCase() || 'R';

  const information = [
    { label: 'Nombre', value: fullName, icon: User },
    { label: 'Correo', value: resident.correo || 'No disponible', icon: Mail },
    {
      label: 'Apartamento',
      value: resident.numero_identificador || resident.apartamento || 'No disponible',
      icon: KeyRound,
    },
    { label: 'Teléfono', value: resident.telefono || 'No disponible', icon: Phone },
  ];

  return (
    <>
      <header className="bg-gradient-to-br from-blue-600 to-blue-500 px-5 pb-8 pt-8 text-white">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/20 text-2xl font-bold text-white">
            {initials}
          </div>
          <h1 className="mt-3 text-2xl font-bold">{fullName}</h1>
          <p className="mt-1 text-sm text-blue-100">
            {resident.correo || ''}
          </p>
          <span className="mt-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
            Residente
          </span>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[430px] space-y-4 px-4 pt-6">
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">
            Información del residente
          </h2>
          <div className="mt-4 space-y-4">
            {information.map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="text-sm font-semibold text-slate-900">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-rose-50 py-3.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-60"
        >
          <LogOut className="h-4 w-4" />
          {loggingOut ? 'Cerrando sesión...' : 'Cerrar sesión'}
        </button>
      </div>
    </>
  );
}
