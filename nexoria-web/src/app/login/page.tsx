"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Eye, EyeOff } from "lucide-react";
import { NexoriaButton, NexoriaInput } from "@/components/ui";
import { apiFetch } from "@/lib/apiClient";
export default function LoginPage() {
  const router = useRouter();
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const iniciarSesion = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (cargando) return;
    setError("");
    setCargando(true);
    try {
      const response = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          correo: correo.trim(),
          password
        })
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "No se pudo iniciar sesión");
        return;
      }
      if (!["ADMIN", "GUARDIA", "RESIDENTE"].includes(data.usuario?.rol_usuario)) {
        setError("El usuario no tiene permisos para acceder");
        return;
      }
      // Redirigimos según el rol
      let destino = "/dashboard"; // default
      if (data.usuario.rol_usuario === "GUARDIA") {
        destino = "/accesos";
      } else if (data.usuario.rol_usuario === "RESIDENTE") {
        destino = "/residente/home";
      }
      router.replace(destino);
      router.refresh();
    } catch (err) {
      console.error("Error al iniciar sesión:", err);
      setError("No se pudo conectar con el servidor");
    } finally {
      setCargando(false);
    }
  };
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
        <div className="mb-8 flex flex-col items-center">
          <Image
            src="/images/nexoria-logo.png"
            alt="Nexoria"
            width={90}
            height={90}
          />
          <h1 className="mt-4 text-2xl font-bold">
            Iniciar sesión
          </h1>
          <p className="mt-2 text-center text-slate-500">
            Bienvenido nuevamente a NEXORIA.
          </p>
        </div>
        <form onSubmit={iniciarSesion} className="space-y-5">
          <NexoriaInput
            label="Correo electrónico"
            type="email"
            placeholder="correo@empresa.com"
            name="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
          />
          <div className="relative">
            <NexoriaInput
              label="Contraseña"
              type={mostrarPassword ? "text" : "password"}
              placeholder="••••••••"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setMostrarPassword((actual) => !actual)}
              aria-label={mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              aria-pressed={mostrarPassword}
              title={mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              className="absolute bottom-0 right-3 flex h-10 w-10 items-center justify-center text-slate-400 transition hover:text-slate-700"
            >
              {mostrarPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {error && (
            <p className="text-sm text-red-600">
              {error}
            </p>
          )}
          <div className="pt-2">
            <NexoriaButton type="submit">
              {cargando ? "Iniciando sesión..." : "Iniciar sesión"}
            </NexoriaButton>
          </div>
        </form>
      </div>
    </main>
  );
}