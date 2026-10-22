
"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Building2,
  Wallet,
  CalendarDays,
  ShieldCheck,
  Package,
  Wrench,
  Vote,
  BarChart3,
  Settings,
  Bot,
} from "lucide-react";
const menuItems = [
  {
    label: "Inicio",
    icon: LayoutDashboard,
    href: "/dashboard",
  },
  {
    label: "Residentes",
    icon: Users,
    href: "/residentes",
  },
  {
    label: "Propiedades",
    icon: Building2,
    href: "/propiedades",
  },
  {
    label: "Finanzas",
    icon: Wallet,
    href: "/finanzas",
  },
  {
    label: "Amenidades",
    icon: CalendarDays,
    href: "/amenidades",
  },
  {
    label: "Paquetería",
    icon: Package,
    href: "/paqueteria",
  },
  {
    label: "Incidencias",
    icon: Wrench,
    href: "/incidencias",
  },
  {
    label: "Votaciones",
    icon: Vote,
    href: "/votaciones",
  },
  {
    label: "Reportes",
    icon: BarChart3,
    href: "/reportes",
  },
  {
    label: "Asistente IA",
    icon: Bot,
    href: "/asistente-ia",
  },
];
export default function AdminSidebar() {
  const pathname = usePathname();
  return (
    <aside className="flex min-h-screen w-64 flex-col border-r border-slate-200 bg-white">
      <div className="flex h-20 items-center gap-3 border-b border-slate-200 px-6">
        <Image
          src="/images/nexoria-logo.png"
          alt="Nexoria"
          width={40}
          height={40}
        />
        <span className="text-lg font-semibold tracking-wide text-slate-900">
          NEXORIA
        </span>
      </div>
      <nav className="flex-1 space-y-1 px-4 py-6">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Icon size={20} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-slate-200 p-4">
        <Link
          href="/configuracion"
          className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
            pathname === "/configuracion"
              ? "bg-blue-50 text-blue-700"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <Settings size={20} />
          Configuración
        </Link>
      </div>
    </aside>
  );
}
