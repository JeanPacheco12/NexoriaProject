
'use client';

import { ReactNode, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { CalendarDays, DoorOpen, Home, User } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { apiFetch } from '@/lib/apiClient';

const NAV_ITEMS: { label: string; href: string; icon: LucideIcon }[] = [
  { label: 'Inicio', href: '/residente/home', icon: Home },
  { label: 'Visitas', href: '/residente/visitas', icon: DoorOpen },
  { label: 'Reservas', href: '/residente/reservas', icon: CalendarDays },
  { label: 'Perfil', href: '/residente/perfil', icon: User },
];

export default function ResidenteLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;

    const verificarSesion = async () => {
      try {
        const res = await apiFetch('/api/auth/me');

        if (!res.ok) {
          throw new Error('Sesión no válida');
        }

        const data = await res.json();
        const usuario = data.usuario ?? data;

        if (usuario.rol_usuario !== 'RESIDENTE') {
          throw new Error('Usuario sin permisos de residente');
        }

        if (active) setAuthorized(true);
      } catch (error) {
        console.error('Error verificando sesión:', error);
        if (active) {
          setAuthorized(false);
          router.replace('/login');
        }
      } finally {
        if (active) setChecking(false);
      }
    };

    verificarSesion();

    return () => {
      active = false;
    };
  }, [router]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm text-slate-500">
          Verificando sesión...
        </p>
      </div>
    );
  }

  if (!authorized) return null;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto min-h-screen w-full max-w-[430px] bg-slate-50">
        <main className="pb-24">{children}</main>
      </div>

      <nav className="fixed bottom-0 left-1/2 z-50 w-full max-w-[430px] -translate-x-1/2 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] pt-2 shadow-lg">
        <div className="mx-auto flex max-w-[430px] items-stretch justify-between px-2">
          {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
            const active = pathname === href;

            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-1 flex-col items-center gap-1 rounded-xl px-2 py-2.5 transition-colors ${
                  active ? 'text-blue-600' : 'text-slate-400'
                }`}
              >
                <Icon className="h-6 w-6" strokeWidth={active ? 2.5 : 2} />
                <span className={`text-[11px] font-medium ${
                  active ? 'text-blue-600' : 'text-slate-400'
                }`}>
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
