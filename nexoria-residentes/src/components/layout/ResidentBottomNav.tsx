
"use client";
import { useRouter, usePathname } from "next/navigation";
import { House, QrCode, CalendarDays, Wallet, UserRound, Package } from "lucide-react";
const navegacion = [
  { titulo: "Inicio", icono: House, ruta: "/home" },
  { titulo: "Visitas", icono: QrCode, ruta: "/visitas" },
  { titulo: "Reservas", icono: CalendarDays, ruta: "/reservas" },
  { titulo: "Paquetes", icono: Package, ruta: "/paqueteria" },
  { titulo: "Pagos", icono: Wallet, ruta: "/pagos" },
  { titulo: "Perfil", icono: UserRound, ruta: "/perfil" }
];
export default function ResidentBottomNav() {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <nav aria-label="Navegación principal" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(15,23,42,0.05)] backdrop-blur-md">
      <div className="mx-auto grid w-full max-w-xl grid-cols-6 px-1 py-2">
        {navegacion.map((item) => {
          const Icono = item.icono;
          const activo = pathname === item.ruta || pathname.startsWith(`${item.ruta}/`);
          return (
            <button
              key={item.titulo}
              type="button"
              onClick={() => router.push(item.ruta)}
              aria-current={activo ? "page" : undefined}
              className={`flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-0.5 text-[10px] transition sm:text-xs ${activo ? "bg-blue-50 font-semibold text-blue-900" : "font-medium text-slate-500 hover:bg-slate-50 hover:text-blue-900"}`}
            >
              <Icono size={20} strokeWidth={activo ? 2.4 : 1.8} />
              <span className="whitespace-nowrap">{item.titulo}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
