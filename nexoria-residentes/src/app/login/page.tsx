
"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
const API_URL = process.env.NEXT_PUBLIC_API_URL;
type RespuestaLogin = {
  error?: string;
  usuario?: {
    id_usuario: number;
    nombre: string;
    apellido: string;
    rol_usuario: string;
    id_condominio: number;
  };
};
export default function LoginPage() {
  const router = useRouter();
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const iniciarSesion = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (cargando) return;
    setError("");
    setCargando(true);
    try {
      if (!API_URL) throw new Error("Falta configurar NEXT_PUBLIC_API_URL");
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ correo: correo.trim(), password })
      });
      const data: RespuestaLogin = await response.json();
      if (!response.ok) {
        setError(data.error || "No se pudo iniciar sesión");
        return;
      }
      if (data.usuario?.rol_usuario !== "RESIDENTE") {
        await fetch(`${API_URL}/api/auth/logout`, {
          method: "POST",
          credentials: "include"
        });
        setError("Esta aplicación es exclusiva para residentes");
        return;
      }
      router.replace("/home");
    } catch (err) {
      console.error("Error de autenticación:", err);
      setError("No fue posible conectar con NEXORIA");
    } finally {
      setCargando(false);
    }
  };
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-5 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white px-7 py-10 shadow-xl">
        <div className="mb-9 text-center">
            <div className="mx-auto mb-5 flex items-center justify-center">
            <Image
                src="/images/nexoria-logo.png"
                alt="Logo de NEXORIA"
                width={110}
                height={110}
                priority
                className="object-contain"
            />
            </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            NEXORIA
          </h1>
          <p className="mt-1 text-sm font-semibold tracking-widest text-blue-700">
            RESIDENTES
          </p>
          <p className="mt-5 text-sm text-slate-500">
            Tu comunidad, siempre conectada.
          </p>
        </div>
        <form onSubmit={iniciarSesion} className="space-y-5">
          <div>
            <label htmlFor="correo" className="mb-2 block text-sm font-medium text-slate-700">
              Correo electrónico
            </label>
            <input
              id="correo"
              type="email"
              autoComplete="username"
              required
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="correo@ejemplo.com"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
              Contraseña
            </label>
            <div className="relative">
              <input
                id="password"
                type={mostrarPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresa tu contraseña"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-20 text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
              <button
                type="button"
                onClick={() => setMostrarPassword(!mostrarPassword)}
                className="absolute inset-y-0 right-3 text-sm font-medium text-blue-700"
              >
                {mostrarPassword ? "Ocultar" : "Mostrar"}
              </button>
            </div>
          </div>
          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={cargando}
            className="w-full rounded-xl bg-blue-950 py-3.5 font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
          >
            {cargando ? "Iniciando sesión..." : "Iniciar sesión"}
          </button>
        </form>
        <p className="mt-8 text-center text-xs text-slate-400">
          NEXORIA · Gestión residencial
        </p>
      </div>
    </main>
  );
}
