
"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Home,
  Save,
} from "lucide-react";

interface Propiedad {
  id: number;
  code: string;
  type: string;
  torre_bloque: string | null;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function EditPropertyPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [form, setForm] = useState({
    code: "",
    type: "Casa",
    torre_bloque: "",
  });
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    const cargarPropiedad = async () => {
      try {
        setCargando(true);
        setError("");
        const respuesta = await fetch(`${API_URL}/api/propiedades/${id}`, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal
        });
        if (!respuesta.ok) {
          if (respuesta.status === 401) {
            throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
          }
          if (respuesta.status === 403) {
            throw new Error("No tienes permisos para consultar esta propiedad.");
          }
          if (respuesta.status === 404) {
            throw new Error("Propiedad no encontrada.");
          }
          throw new Error("No se pudo cargar la propiedad.");
        }
        const datos: Propiedad = await respuesta.json();
        if (controller.signal.aborted) return;
        setForm({
          code: datos.code || "",
          type: datos.type || "Casa",
          torre_bloque: datos.torre_bloque || ""
        });
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Error al cargar propiedad:", err);
        setError(err instanceof Error ? err.message : "Error de conexión.");
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    };
    cargarPropiedad();
    return () => controller.abort();
  }, [id]);

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (guardando) return;
    setError("");
    if (!form.code.trim()) {
      setError("El código o número de la propiedad es obligatorio.");
      return;
    }
    setGuardando(true);
    try {
      const respuesta = await fetch(`${API_URL}/api/propiedades/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
          numero_identificador: form.code.trim(),
          tipo_propiedad: form.type === "Casa" ? "CASA" : "APARTAMENTO",
          torre_bloque: form.torre_bloque.trim() || null
        })
      });
      const datos = await respuesta.json().catch(() => null);
      if (!respuesta.ok) {
        throw new Error(datos?.error || "No se pudieron guardar los cambios.");
      }
      router.push(`/propiedades/${id}`);
      router.refresh();
    } catch (err) {
      console.error("Error al actualizar propiedad:", err);
      setError(err instanceof Error ? err.message : "Error de conexión con el servidor.");
    } finally {
      setGuardando(false);
    }
  }

  if (cargando) {
    return (
      <main className="min-h-screen bg-slate-50 p-6 flex items-center justify-center">
        <p className="text-sm text-slate-500">Cargando propiedad...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center gap-4">
          <Link
            href={`/propiedades/${id}`}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Editar propiedad
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Actualiza la información de la propiedad {form.code}.
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="grid gap-5 md:grid-cols-2">
            <FormField label="Código o número" icon={<Home size={18} />}>
              <input
                name="code"
                value={form.code}
                onChange={handleChange}
                placeholder="Ej. A-01"
                required
                className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none transition focus:border-slate-400"
              />
            </FormField>

            <FormField label="Tipo de propiedad" icon={<Building2 size={18} />}>
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pr-4 text-sm text-slate-900 outline-none transition focus:border-slate-400"
              >
                <option value="Casa">Casa</option>
                <option value="Apartamento">Apartamento</option>
              </select>
            </FormField>

            <FormField
              label={form.type === "Casa" ? "Sector o bloque (opcional)" : "Torre o bloque (opcional)"}
              icon={<Building2 size={18} />}
            >
              <input
                name="torre_bloque"
                value={form.torre_bloque}
                onChange={handleChange}
                placeholder={form.type === "Casa" ? "Ej. Sector A" : "Ej. Torre B"}
                className="w-full rounded-xl border border-slate-200 py-3 pr-4 text-sm text-slate-900 outline-none transition focus:border-slate-400"
              />
            </FormField>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <Link
              href={`/propiedades/${id}`}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={guardando}
              className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={17} />
              {guardando ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

function FormField({
  label,
  icon,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="relative">
        <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
          {icon}
        </div>
        <div className="[&>input]:pl-11 [&>select]:pl-11">
          {children}
        </div>
      </div>
    </div>
  );
}
