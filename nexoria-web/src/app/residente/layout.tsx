'use client';

import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { CalendarDays, DoorOpen, Home, User } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const NAV_ITEMS: { label: string; href: string; icon: LucideIcon }[] = [
  { label: 'Inicio', href: '/residente/home', icon: Home },
  { label: 'Visitas', href: '/residente/visitas', icon: DoorOpen },
  { label: 'Reservas', href: '/residente/reservas', icon: CalendarDays },
  { label: 'Perfil', href: '/residente/perfil', icon: User },
];

export default function ResidenteLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Contenedor móvil: ancho máximo central */}
      <div className="mx-auto w-full max-w-[430px] min-h-screen bg-slate-50">
        <main className="pb-24">{children}</main>
      </div>

      {/* Bottom Navigation Bar */}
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
                <span className={`text-[11px] font-medium ${active ? 'text-blue-600' : 'text-slate-400'}`}>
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