
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  QrCode,
  LogOut,
  ArrowRightLeft,
  Package,
} from "lucide-react";
import { apiFetch } from "@/lib/apiClient";

const menuItems = [
  { label: "Inicio", icon: LayoutDashboard, href: "/accesos" },
  { label: "Entrada de residentes", icon: Users, href: "/accesos/residentes/entrada" },
  { label: "Escanear QR", icon: QrCode, href: "/accesos/visitantes/entrada" },
  { label: "Registrar salida", icon: ArrowRightLeft, href: "/accesos/salida" },
  { label: "Paquetería", icon: Package, href: "/paqueteria" },
];

export default function GaritaLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname();
  const router = useRouter();

  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function verificarSesion() {
      try {
        const response = await apiFetch("/api/auth/me", {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) throw new Error("Sesión no válida");

        const data = await response.json();

        if (controller.signal.aborted) return;

        if (data.usuario?.rol_usuario !== "GUARDIA") {
          router.replace(
            data.usuario?.rol_usuario === "ADMIN"
              ? "/dashboard"
              : "/login"
          );
          return;
        }

        setAuthorized(true);
      } catch {
        if (!controller.signal.aborted) router.replace("/login");
      } finally {
        if (!controller.signal.aborted) setChecking(false);
      }
    }

    void verificarSesion();
    return () => controller.abort();
  }, [router]);

  async function cerrarSesion() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const response = await apiFetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) throw new Error("No se pudo cerrar sesión");

      setAuthorized(false);
      router.replace("/login");
      router.refresh();
    } catch {
      setLoggingOut(false);
      window.alert("No se pudo cerrar la sesión. Intenta nuevamente.");
    }
  }

  if (checking || !authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm text-slate-500">
          Verificando sesión de Garita...
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden min-h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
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
          <button
            type="button"
            onClick={() => void cerrarSesion()}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
          >
            <LogOut size={20} />
            {loggingOut ? "Cerrando sesión..." : "Cerrar sesión"}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <nav className="flex gap-2 overflow-x-auto border-b border-slate-200 bg-white px-4 py-3 md:hidden">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition ${
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                <Icon size={16} />
                {item.label}
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => void cerrarSesion()}
            disabled={loggingOut}
            className="flex shrink-0 items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600 disabled:opacity-50"
          >
            <LogOut size={16} />
            Salir
          </button>
        </nav>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
