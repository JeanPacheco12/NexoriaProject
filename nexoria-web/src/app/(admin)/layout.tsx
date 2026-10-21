"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/layout/AdminSidebar";
import AdminHeader from "@/components/layout/AdminHeader";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    async function verificarSesion() {
      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("Sesión no válida");
        }
        const data = await response.json();
        if (data.usuario?.rol_usuario !== "ADMIN") {
          if (!controller.signal.aborted) {
            router.replace(data.usuario?.rol_usuario === "GUARDIA" ? "/accesos" : "/login");
          }
          return;
        }
        if (!controller.signal.aborted) {
          setAuthenticated(true);
        }
      } catch {
        if (!controller.signal.aborted) {
          setAuthenticated(false);
          router.replace("/login");
        }
      } finally {
        if (!controller.signal.aborted) {
          setChecking(false);
        }
      }
    }
    verificarSesion();
    return () => controller.abort();
  }, [router]);
  if (checking || !authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm text-slate-500">
          Verificando sesión...
        </p>
      </div>
    );
  }
  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader />
        <main className="flex-1 p-8">
          {children}
        </main>
      </div>
    </div>
  );
}