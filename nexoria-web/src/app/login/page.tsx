
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { NexoriaButton, NexoriaInput } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

  const iniciarSesion = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (cargando) return;
    setError("");
    setCargando(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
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

      if (!["ADMIN", "GUARDIA"].includes(data.usuario?.rol_usuario)) {
        setError("El usuario no tiene permisos para acceder");
        return;
      }

      const destino = data.usuario.rol_usuario === "ADMIN"
        ? "/dashboard"
        : "/accesos";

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
          <NexoriaInput
            label="Contraseña"
            type="password"
            placeholder="••••••••"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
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
