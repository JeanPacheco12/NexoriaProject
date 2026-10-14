
"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  UserRound,
  Phone,
  Mail,
  Home,
  BadgeCheck,
  Lock,
} from "lucide-react";

interface Propiedad {
  id: number;
  code: string;
  type: string;
  torre_bloque: string | null;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function NewResidentPage() {
  const router = useRouter();
  const [formulario, setFormulario] = useState({
    nombre: "",
    apellido: "",
    telefono: "",
    correo: "",
    password: "",
    dpi: "",
    id_propiedad: "",
    tipo_residente: "",
    estado: "ACTIVO"
  });
  const [propiedades, setPropiedades] = useState<Propiedad[]>([]);
  const [cargandoPropiedades, setCargandoPropiedades] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const cargarPropiedades = async () => {
      try {
        const respuesta = await fetch(`${API_URL}/api/propiedades`, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal
        });
        if (!respuesta.ok) {
          throw new Error("No se pudieron cargar las propiedades.");
        }
        const datos: Propiedad[] = await respuesta.json();
        if (!controller.signal.aborted) {
          setPropiedades(Array.isArray(datos) ? datos : []);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Error al cargar propiedades:", err);
        setError(err instanceof Error ? err.message : "Error de conexión.");
      } finally {
        if (!controller.signal.aborted) setCargandoPropiedades(false);
      }
    };
    cargarPropiedades();
    return () => controller.abort();
  }, []);

  const actualizarCampo = (campo: keyof typeof formulario, valor: string) => {
    setFormulario((anterior) => ({
      ...anterior,
      [campo]: valor
    }));
    setError("");
  };

  const guardarResidente = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (guardando) return;
    setError("");

    if (
      !formulario.nombre.trim() ||
      !formulario.apellido.trim() ||
      !formulario.correo.trim() ||
      !formulario.password ||
      !formulario.tipo_residente
    ) {
      setError("Completa todos los campos obligatorios.");
      return;
    }

    if (formulario.password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    if (formulario.dpi && !/^[0-9]{13}$/.test(formulario.dpi)) {
      setError("El DPI debe contener exactamente 13 dígitos.");
      return;
    }

    setGuardando(true);
    let residenteCreado: number | null = null;

    try {
      const respuesta = await fetch(`${API_URL}/api/residentes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
          nombre: formulario.nombre.trim(),
          apellido: formulario.apellido.trim(),
          telefono: formulario.telefono.trim(),
          correo: formulario.correo.trim(),
          password: formulario.password,
          dpi: formulario.dpi,
          tipo_residente: formulario.tipo_residente,
          estado: formulario.estado
        })
      });

      const datos = await respuesta.json().catch(() => null);

      if (!respuesta.ok) {
        if (respuesta.status === 401) {
          throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
        }
        if (respuesta.status === 403) {
          throw new Error("No tienes permisos para registrar residentes.");
        }
        throw new Error(datos?.error || "No se pudo registrar el residente.");
      }

      residenteCreado = datos?.residente?.id_usuario;

      if (formulario.id_propiedad) {
        if (!residenteCreado) {
          throw new Error("El residente fue creado, pero no se recibió su identificador para asociarlo.");
        }

        const asociacion = await fetch(
          `${API_URL}/api/propiedades/${formulario.id_propiedad}/residentes`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
              id_residente: residenteCreado
            })
          }
        );

        const datosAsociacion = await asociacion.json().catch(() => null);

        if (!asociacion.ok) {
          throw new Error(datosAsociacion?.error || "No se pudo asociar la propiedad.");
        }
      }

      router.push("/residentes");
      router.refresh();
    } catch (error) {
      console.error("Error al registrar residente:", error);
      const mensaje = error instanceof Error ? error.message : "Error de conexión con el servidor.";
      if (residenteCreado) {
        setError(`El residente ya fue registrado, pero no se completó la asociación: ${mensaje}. Puedes asociarlo desde Editar residente. No vuelvas a registrarlo.`);
      } else {
        setError(mensaje);
      }
    } finally {
      setGuardando(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <Link
            href="/residentes"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-800"
          >
            <ArrowLeft size={17} />
            Volver a residentes
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Nuevo residente
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Registra la información principal del residente.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={guardarResidente} className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <UserRound size={20} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Información personal
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Datos básicos de identificación y contacto.
                  </p>
                </div>
              </div>
            </div>
            <div className="grid gap-6 p-6 md:grid-cols-2">
              <FormField label="Nombre" icon={<UserRound size={18} />}>
                <input
                  type="text"
                  placeholder="Ej. Carlos"
                  value={formulario.nombre}
                  onChange={(e) => actualizarCampo("nombre", e.target.value)}
                  required
                  className="form-input"
                />
              </FormField>
              <FormField label="Apellido" icon={<UserRound size={18} />}>
                <input
                  type="text"
                  placeholder="Ej. López"
                  value={formulario.apellido}
                  onChange={(e) => actualizarCampo("apellido", e.target.value)}
                  required
                  className="form-input"
                />
              </FormField>
              <FormField label="Teléfono" icon={<Phone size={18} />}>
                <input
                  type="tel"
                  placeholder="Ej. 5555-1234"
                  value={formulario.telefono}
                  onChange={(e) => actualizarCampo("telefono", e.target.value)}
                  className="form-input"
                />
              </FormField>
              <FormField label="Correo electrónico" icon={<Mail size={18} />}>
                <input
                  type="email"
                  placeholder="Ej. residente@email.com"
                  value={formulario.correo}
                  onChange={(e) => actualizarCampo("correo", e.target.value)}
                  required
                  className="form-input"
                />
              </FormField>
              <FormField label="Contraseña inicial" icon={<Lock size={18} />}>
                <input
                  type="password"
                  placeholder="Mínimo 8 caracteres"
                  value={formulario.password}
                  onChange={(e) => actualizarCampo("password", e.target.value)}
                  minLength={8}
                  autoComplete="new-password"
                  required
                  className="form-input"
                />
              </FormField>
              <FormField label="Documento de identificación (DPI)" icon={<BadgeCheck size={18} />}>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={13}
                  placeholder="13 dígitos (opcional)"
                  value={formulario.dpi}
                  onChange={(e) => actualizarCampo("dpi", e.target.value.replace(/\D/g, ""))}
                  className="form-input"
                />
              </FormField>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Home size={20} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Información residencial
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Configura el tipo y estado del residente.
                  </p>
                </div>
              </div>
            </div>
            <div className="grid gap-6 p-6 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Propiedad
                </label>
                <select
                  value={formulario.id_propiedad}
                  onChange={(e) => actualizarCampo("id_propiedad", e.target.value)}
                  disabled={cargandoPropiedades}
                  className="form-input"
                >
                  <option value="">
                    {cargandoPropiedades ? "Cargando propiedades..." : "Sin asignar"}
                  </option>
                  {propiedades.map((propiedad) => (
                    <option key={propiedad.id} value={String(propiedad.id)}>
                      {propiedad.code} - {propiedad.type}
                      {propiedad.torre_bloque ? ` (${propiedad.torre_bloque})` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Tipo de residente
                </label>
                <select
                  value={formulario.tipo_residente}
                  onChange={(e) => actualizarCampo("tipo_residente", e.target.value)}
                  required
                  className="form-input"
                >
                  <option value="">Seleccionar tipo</option>
                  <option value="PROPIETARIO">Propietario</option>
                  <option value="INQUILINO">Inquilino</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Estado
                </label>
                <select
                  value={formulario.estado}
                  onChange={(e) => actualizarCampo("estado", e.target.value)}
                  className="form-input"
                >
                  <option value="ACTIVO">Activo</option>
                  <option value="INACTIVO">Inactivo</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Fecha de ingreso
                </label>
                <input type="date" disabled className="form-input" />
              </div>
            </div>
          </section>

          <div className="flex items-center justify-end gap-3">
            <Link
              href="/residentes"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={guardando}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={18} />
              {guardando ? "Guardando..." : "Guardar residente"}
            </button>
          </div>
        </form>
      </div>

      <style jsx>{`
        .form-input {
          width: 100%;
          border-radius: 0.75rem;
          border: 1px solid rgb(226 232 240);
          background: white;
          padding: 0.625rem 0.875rem;
          font-size: 0.875rem;
          color: rgb(51 65 85);
          outline: none;
          transition: 0.2s;
        }
        .form-input:focus {
          border-color: rgb(59 130 246);
          box-shadow: 0 0 0 3px rgb(219 234 254);
        }
        .form-input:disabled {
          background: rgb(248 250 252);
          color: rgb(100 116 139);
        }
      `}</style>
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
        <div className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-slate-400">
          {icon}
        </div>
        <div className="[&>input]:!pl-12">
          {children}
        </div>
      </div>
    </div>
  );
}
