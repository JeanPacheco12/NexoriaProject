
"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  UserRound,
  Phone,
  Mail,
  Home,
  BadgeCheck,
} from "lucide-react";

interface Residente {
  id_usuario: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string | null;
  dpi: string | null;
  tipo_residente: string;
  estado: string;
}

interface Propiedad {
  id: number;
  code: string;
  type: string;
  torre_bloque: string | null;
}

interface PropiedadAsociada extends Propiedad {
  fecha_ingreso: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function EditResidentPage() {
  const params = useParams();
  const router = useRouter();
  const residenteId = params.id as string;

  const [residente, setResidente] = useState<Residente | null>(null);
  const [propiedades, setPropiedades] = useState<Propiedad[]>([]);
  const [asociaciones, setAsociaciones] = useState<PropiedadAsociada[]>([]);
  const [idPropiedadOriginal, setIdPropiedadOriginal] = useState("");
  const [formulario, setFormulario] = useState({
    nombre: "",
    apellido: "",
    correo: "",
    telefono: "",
    dpi: "",
    id_propiedad: "",
    tipo_residente: "PROPIETARIO",
    estado: "ACTIVO"
  });

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  // Obtener información del residente y las propiedades disponibles
  useEffect(() => {
    if (!residenteId) return;
    const controller = new AbortController();

    const cargarResidente = async () => {
      try {
        setCargando(true);
        setError("");

        const opciones: RequestInit = {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal
        };

        const [resResidente, resPropiedades, resAsociaciones] = await Promise.all([
          fetch(`${API_URL}/api/residentes/${residenteId}`, opciones),
          fetch(`${API_URL}/api/propiedades`, opciones),
          fetch(`${API_URL}/api/residentes/${residenteId}/propiedades`, opciones)
        ]);

        if (!resResidente.ok) {
          if (resResidente.status === 401) {
            throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
          }
          if (resResidente.status === 403) {
            throw new Error("No tienes permisos para consultar este residente.");
          }
          if (resResidente.status === 404) {
            throw new Error("Residente no encontrado.");
          }
          throw new Error("No se pudo cargar el residente.");
        }

        if (!resPropiedades.ok || !resAsociaciones.ok) {
          throw new Error("No se pudieron consultar las propiedades del residente.");
        }

        const datos: Residente = await resResidente.json();
        const listaPropiedades: Propiedad[] = await resPropiedades.json();
        const listaAsociaciones: PropiedadAsociada[] = await resAsociaciones.json();

        if (!Array.isArray(listaPropiedades) || !Array.isArray(listaAsociaciones)) {
          throw new Error("El servidor devolvió información inválida.");
        }

        if (controller.signal.aborted) return;

        const propiedadActual = listaAsociaciones[0];
        const propiedadSeleccionada = propiedadActual
          ? String(propiedadActual.id)
          : "";

        setResidente(datos);
        setPropiedades(listaPropiedades);
        setAsociaciones(listaAsociaciones);
        setIdPropiedadOriginal(propiedadSeleccionada);

        setFormulario({
          nombre: datos.nombre || "",
          apellido: datos.apellido || "",
          correo: datos.correo || "",
          telefono: datos.telefono || "",
          dpi: datos.dpi || "",
          id_propiedad: propiedadSeleccionada,
          tipo_residente: datos.tipo_residente,
          estado: datos.estado
        });
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Error al cargar residente:", err);
        setError(err instanceof Error ? err.message : "Error de conexión.");
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    };

    cargarResidente();
    return () => controller.abort();
  }, [residenteId]);

  const actualizarCampo = (campo: keyof typeof formulario, valor: string) => {
    setFormulario((anterior) => ({
      ...anterior,
      [campo]: valor
    }));
    setError("");
    setMensaje("");
  };

  // Guardar información y actualizar la asociación cuando corresponda
  const guardarCambios = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!residente || guardando) return;

    setError("");
    setMensaje("");

    if (
      !formulario.nombre.trim() ||
      !formulario.apellido.trim() ||
      !formulario.correo.trim()
    ) {
      setError("Nombre, apellido y correo electrónico son obligatorios.");
      return;
    }

    if (formulario.dpi && !/^[0-9]{13}$/.test(formulario.dpi)) {
      setError("El DPI debe contener exactamente 13 dígitos.");
      return;
    }

    setGuardando(true);
    let datosPersonalesGuardados = false;

    try {
      const respuesta = await fetch(
        `${API_URL}/api/residentes/${residenteId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          credentials: "include",
          body: JSON.stringify({
            nombre: formulario.nombre.trim(),
            apellido: formulario.apellido.trim(),
            correo: formulario.correo.trim(),
            telefono: formulario.telefono.trim(),
            dpi: formulario.dpi,
            tipo_residente: formulario.tipo_residente,
            estado: formulario.estado
          })
        }
      );

      const datos = await respuesta.json().catch(() => null);

      if (!respuesta.ok) {
        throw new Error(datos?.error || "No se pudieron guardar los cambios.");
      }

      datosPersonalesGuardados = true;

      const cambiarPropiedad = formulario.id_propiedad !== idPropiedadOriginal;
      const variasAsociaciones = asociaciones.length > 1;

      if (cambiarPropiedad || variasAsociaciones) {
        const respuestaPropiedad = await fetch(
          `${API_URL}/api/residentes/${residenteId}/propiedad`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
              id_propiedad: formulario.id_propiedad
                ? Number(formulario.id_propiedad)
                : null
            })
          }
        );

        const datosPropiedad = await respuestaPropiedad.json().catch(() => null);

        if (!respuestaPropiedad.ok) {
          throw new Error(
            datosPropiedad?.error || "No se pudo actualizar la propiedad asociada."
          );
        }
      }

      setResidente(datos.residente);
      setMensaje("Información del residente actualizada correctamente.");
      router.push(`/residentes/${residenteId}`);
      router.refresh();
    } catch (err) {
      console.error("Error al guardar residente:", err);
      const detalle = err instanceof Error
        ? err.message
        : "Error al guardar los cambios.";

      setError(
        datosPersonalesGuardados
          ? `Los datos personales fueron guardados, pero hubo un problema con la propiedad: ${detalle}`
          : detalle
      );
    } finally {
      setGuardando(false);
    }
  };

  const asociacionSeleccionada = asociaciones.find(
    (propiedad) => String(propiedad.id) === formulario.id_propiedad
  );

  if (cargando) {
    return (
      <main className="min-h-screen bg-slate-50 p-8 flex items-center justify-center">
        <p>Cargando datos del residente...</p>
      </main>
    );
  }

  if (!residente) {
    return (
      <main className="min-h-screen bg-slate-50 p-8 flex flex-col items-center justify-center gap-4">
        <p className="text-red-600">{error || "Residente no encontrado."}</p>
        <Link href="/residentes" className="text-blue-600">
          Volver a residentes
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <Link
            href={`/residentes/${residenteId}`}
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium !text-slate-500 no-underline transition hover:!text-slate-800"
          >
            <ArrowLeft size={17} />
            Volver al residente
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Editar residente
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Actualiza la información registrada del residente.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {mensaje && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {mensaje}
          </div>
        )}

        <form onSubmit={guardarCambios} className="space-y-6">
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
                    Modifica los datos de identificación y contacto.
                  </p>
                </div>
              </div>
            </div>
            <div className="grid gap-6 p-6 md:grid-cols-2">
              <FormField label="Nombre" icon={<UserRound size={18} />}>
                <input
                  type="text"
                  value={formulario.nombre}
                  onChange={(e) => actualizarCampo("nombre", e.target.value)}
                  required
                  className="form-input"
                />
              </FormField>
              <FormField label="Apellido" icon={<UserRound size={18} />}>
                <input
                  type="text"
                  value={formulario.apellido}
                  onChange={(e) => actualizarCampo("apellido", e.target.value)}
                  required
                  className="form-input"
                />
              </FormField>
              <FormField label="Teléfono" icon={<Phone size={18} />}>
                <input
                  type="tel"
                  value={formulario.telefono}
                  onChange={(e) => actualizarCampo("telefono", e.target.value)}
                  placeholder="Sin registrar"
                  className="form-input"
                />
              </FormField>
              <FormField label="Correo electrónico" icon={<Mail size={18} />}>
                <input
                  type="email"
                  value={formulario.correo}
                  onChange={(e) => actualizarCampo("correo", e.target.value)}
                  required
                  className="form-input"
                />
              </FormField>
              <FormField
                label="Documento de identificación (DPI)"
                icon={<BadgeCheck size={18} />}
              >
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={13}
                  value={formulario.dpi}
                  onChange={(e) =>
                    actualizarCampo("dpi", e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="13 dígitos (opcional)"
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
                    Actualiza la información residencial del residente.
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
                  onChange={(e) =>
                    actualizarCampo("id_propiedad", e.target.value)
                  }
                  className="form-input"
                >
                  <option value="">Sin asignar</option>
                  {propiedades.map((propiedad) => (
                    <option key={propiedad.id} value={String(propiedad.id)}>
                      {propiedad.code} - {propiedad.type}
                      {propiedad.torre_bloque
                        ? ` (${propiedad.torre_bloque})`
                        : ""}
                    </option>
                  ))}
                </select>
                {asociaciones.length > 1 && (
                  <p className="mt-2 text-xs text-amber-700">
                    Este residente tiene varias propiedades asociadas. Al guardar,
                    se conservará únicamente la propiedad seleccionada.
                  </p>
                )}
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Tipo de residente
                </label>
                <select
                  value={formulario.tipo_residente}
                  onChange={(e) =>
                    actualizarCampo("tipo_residente", e.target.value)
                  }
                  className="form-input"
                >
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
                  onChange={(e) =>
                    actualizarCampo("estado", e.target.value)
                  }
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
                <input
                  type="date"
                  value={asociacionSeleccionada?.fecha_ingreso || ""}
                  disabled
                  className="form-input"
                />
              </div>
            </div>
          </section>

          <div className="flex items-center justify-end gap-3">
            <Link
              href={`/residentes/${residenteId}`}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium !text-slate-600 no-underline transition hover:bg-slate-50 hover:!text-slate-800"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={guardando}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={18} />
              {guardando ? "Guardando..." : "Guardar cambios"}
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
