
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  MapPin,
  Users,
  Clock3,
  Wallet,
  CalendarDays,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"
).replace(/\/$/, "");

type EstadoAdministrativo = "Activa" | "Mantenimiento" | "Inactiva";

type AmenidadAPI = {
  id_amenidad: number;
  id_condominio: number;
  nombre_amenidad: string;
  descripcion: string | null;
  ubicacion: string | null;
  capacidad: number | null;
  hora_inicio: string | null;
  hora_fin: string | null;
  duracion_minima: number | null;
  duracion_maxima: number | null;
  anticipacion_maxima: number | null;
  costo_reserva: number | string | null;
  deposito: number | string | null;
  requiere_aprobacion: boolean | null;
  estado_administrativo: EstadoAdministrativo;
};

type FormAmenidad = {
  nombre: string;
  descripcion: string;
  ubicacion: string;
  capacidad: string;
  horaInicio: string;
  horaFin: string;
  duracionMinima: string;
  duracionMaxima: string;
  anticipacionMaxima: string;
  costo: string;
  deposito: string;
  requiereAprobacion: boolean;
  estadoAdministrativo: EstadoAdministrativo;
};

const formularioInicial: FormAmenidad = {
  nombre: "",
  descripcion: "",
  ubicacion: "",
  capacidad: "",
  horaInicio: "",
  horaFin: "",
  duracionMinima: "",
  duracionMaxima: "",
  anticipacionMaxima: "",
  costo: "",
  deposito: "",
  requiereAprobacion: false,
  estadoAdministrativo: "Activa",
};

function convertirAmenidad(datos: AmenidadAPI): FormAmenidad {
  return {
    nombre: datos.nombre_amenidad || "",
    descripcion: datos.descripcion || "",
    ubicacion: datos.ubicacion || "",
    capacidad:
      datos.capacidad == null ? "" : String(datos.capacidad),
    horaInicio: datos.hora_inicio || "",
    horaFin: datos.hora_fin || "",
    duracionMinima:
      datos.duracion_minima == null
        ? ""
        : String(datos.duracion_minima),
    duracionMaxima:
      datos.duracion_maxima == null
        ? ""
        : String(datos.duracion_maxima),
    anticipacionMaxima:
      datos.anticipacion_maxima == null
        ? ""
        : String(datos.anticipacion_maxima),
    costo:
      datos.costo_reserva == null
        ? ""
        : String(datos.costo_reserva),
    deposito:
      datos.deposito == null
        ? ""
        : String(datos.deposito),
    requiereAprobacion: datos.requiere_aprobacion ?? false,
    estadoAdministrativo: datos.estado_administrativo,
  };
}

export default function EditarAmenidadPage() {
  const router = useRouter();
  const params = useParams();

  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const [errores, setErrores] = useState<Record<string, string>>({});
  const [errorServidor, setErrorServidor] = useState("");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [amenidadEncontrada, setAmenidadEncontrada] = useState(false);
  const [nombreOriginal, setNombreOriginal] = useState("");

  const [form, setForm] = useState<FormAmenidad>(formularioInicial);

  useEffect(() => {
    const controller = new AbortController();

    async function cargarAmenidad() {
      try {
        setCargando(true);
        setErrorServidor("");
        setAmenidadEncontrada(false);

        if (!id || !/^\d+$/.test(id) || Number(id) < 1) {
          throw new Error("El identificador de la amenidad no es válido.");
        }

        const respuesta = await fetch(
          `${API_URL}/api/amenidades/${id}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (!respuesta.ok) {
          if (respuesta.status === 404) {
            throw new Error("Amenidad no encontrada.");
          }

          if (respuesta.status === 401) {
            throw new Error(
              "Tu sesión ha expirado. Inicia sesión nuevamente."
            );
          }

          throw new Error("No se pudo cargar la amenidad.");
        }

        const datos: AmenidadAPI = await respuesta.json();

        if (!datos || !datos.id_amenidad) {
          throw new Error("La respuesta del servidor no es válida.");
        }

        setForm(convertirAmenidad(datos));
        setNombreOriginal(datos.nombre_amenidad);
        setAmenidadEncontrada(true);
      } catch (error) {
        if (controller.signal.aborted) return;

        setErrorServidor(
          error instanceof Error
            ? error.message
            : "Error al cargar la amenidad."
        );
      } finally {
        if (!controller.signal.aborted) {
          setCargando(false);
        }
      }
    }

    cargarAmenidad();

    return () => controller.abort();
  }, [id]);

  const handleChange = (
    e:
      | React.ChangeEvent<HTMLInputElement>
      | React.ChangeEvent<HTMLTextAreaElement>
      | React.ChangeEvent<HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrorServidor("");

    setErrores((prev) => {
      const nuevosErrores = { ...prev };

      delete nuevosErrores[name];

      if (name === "horaInicio" || name === "horaFin") {
        delete nuevosErrores.horario;
        delete nuevosErrores.duracionMaxima;
      }

      if (name === "duracionMinima") {
        delete nuevosErrores.duracionMinima;
        delete nuevosErrores.duracionMaxima;
      }

      if (name === "duracionMaxima") {
        delete nuevosErrores.duracionMaxima;
      }

      return nuevosErrores;
    });
  };

  const validarFormulario = () => {
    const nuevosErrores: Record<string, string> = {};

    if (!form.nombre.trim()) {
      nuevosErrores.nombre = "El nombre es obligatorio.";
    }

    if (!form.ubicacion.trim()) {
      nuevosErrores.ubicacion = "La ubicación es obligatoria.";
    }

    if (
      !form.capacidad ||
      !Number.isSafeInteger(Number(form.capacidad)) ||
      Number(form.capacidad) <= 0
    ) {
      nuevosErrores.capacidad =
        "La capacidad debe ser un número entero mayor que 0.";
    }

    if (!form.horaInicio || !form.horaFin) {
      nuevosErrores.horario =
        "Debes indicar el horario completo.";
    } else if (form.horaFin <= form.horaInicio) {
      nuevosErrores.horario =
        "La hora de cierre debe ser posterior a la hora de apertura.";
    }

    if (
      !form.duracionMinima ||
      !Number.isSafeInteger(Number(form.duracionMinima)) ||
      Number(form.duracionMinima) <= 0
    ) {
      nuevosErrores.duracionMinima =
        "La duración mínima debe ser un número entero mayor que 0.";
    }

    if (
      !form.duracionMaxima ||
      !Number.isSafeInteger(Number(form.duracionMaxima)) ||
      Number(form.duracionMaxima) <= 0
    ) {
      nuevosErrores.duracionMaxima =
        "La duración máxima debe ser un número entero mayor que 0.";
    } else if (
      Number(form.duracionMaxima) < Number(form.duracionMinima)
    ) {
      nuevosErrores.duracionMaxima =
        "La duración máxima no puede ser menor que la mínima.";
    }

    if (
      form.horaInicio &&
      form.horaFin &&
      form.horaFin > form.horaInicio
    ) {
      const [inicioHoras, inicioMinutos] =
        form.horaInicio.split(":").map(Number);

      const [finHoras, finMinutos] =
        form.horaFin.split(":").map(Number);

      const horasDisponibles =
        ((finHoras * 60 + finMinutos) -
          (inicioHoras * 60 + inicioMinutos)) / 60;

      if (Number(form.duracionMaxima) > horasDisponibles) {
        nuevosErrores.duracionMaxima =
          "La duración máxima no puede superar el horario disponible.";
      }
    }

    if (
      !form.anticipacionMaxima ||
      !Number.isSafeInteger(Number(form.anticipacionMaxima)) ||
      Number(form.anticipacionMaxima) <= 0
    ) {
      nuevosErrores.anticipacionMaxima =
        "La anticipación máxima debe ser al menos de 1 día.";
    }

    if (
      form.costo !== "" &&
      (!Number.isFinite(Number(form.costo)) ||
        Number(form.costo) < 0)
    ) {
      nuevosErrores.costo =
        "El costo no puede ser negativo.";
    }

    if (
      form.deposito !== "" &&
      (!Number.isFinite(Number(form.deposito)) ||
        Number(form.deposito) < 0)
    ) {
      nuevosErrores.deposito =
        "El depósito no puede ser negativo.";
    }

    setErrores(nuevosErrores);

    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (guardando || !amenidadEncontrada || !validarFormulario()) {
      return;
    }

    try {
      setGuardando(true);
      setErrorServidor("");

      const datosAmenidad = {
        nombre_amenidad: form.nombre.trim(),
        descripcion: form.descripcion.trim(),
        ubicacion: form.ubicacion.trim(),
        capacidad: Number(form.capacidad),
        hora_inicio: form.horaInicio,
        hora_fin: form.horaFin,
        duracion_minima: Number(form.duracionMinima),
        duracion_maxima: Number(form.duracionMaxima),
        anticipacion_maxima: Number(form.anticipacionMaxima),
        costo_reserva:
          form.costo === "" ? 0 : Number(form.costo),
        deposito:
          form.deposito === "" ? 0 : Number(form.deposito),
        requiere_aprobacion: form.requiereAprobacion,
        estado_administrativo: form.estadoAdministrativo,
      };

      const respuesta = await fetch(
        `${API_URL}/api/amenidades/${id}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(datosAmenidad),
        }
      );

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          resultado.error || "No se pudo actualizar la amenidad."
        );
      }

      router.push(`/amenidades/${id}`);
      router.refresh();
    } catch (error) {
      setErrorServidor(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al actualizar la amenidad."
      );
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) {
    return (
      <main className="space-y-6">
        <Link
          href="/amenidades"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft size={18} />
          Volver a amenidades
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Cargando información de la amenidad...
        </div>
      </main>
    );
  }

  if (!amenidadEncontrada) {
    return (
      <main className="space-y-6">
        <Link
          href="/amenidades"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft size={18} />
          Volver a amenidades
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <h1 className="text-xl font-semibold text-slate-900">
            Amenidad no encontrada
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {errorServidor ||
              "No fue posible encontrar la amenidad seleccionada."}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="space-y-6">
      <div>
        <Link
          href={`/amenidades/${id}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft size={18} />
          Volver al detalle
        </Link>

        <div className="mt-4">
          <h1 className="text-2xl font-bold text-slate-900">
            Editar amenidad
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Modifica la información y configuración de{" "}
            <span className="font-medium text-slate-700">
              {nombreOriginal}
            </span>
            .
          </p>
        </div>
      </div>

      {errorServidor && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {errorServidor}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* INFORMACIÓN GENERAL */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Información general
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Datos principales de la amenidad.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <FormField
                label="Nombre de la amenidad"
                icon={<Building2 size={18} />}
              >
                <input
                  type="text"
                  name="nombre"
                  value={form.nombre}
                  onChange={handleChange}
                  className={inputClass(!!errores.nombre)}
                />
              </FormField>
              <ErrorMessage mensaje={errores.nombre} />
            </div>

            <div>
              <FormField
                label="Ubicación"
                icon={<MapPin size={18} />}
              >
                <input
                  type="text"
                  name="ubicacion"
                  value={form.ubicacion}
                  onChange={handleChange}
                  className={inputClass(!!errores.ubicacion)}
                />
              </FormField>
              <ErrorMessage mensaje={errores.ubicacion} />
            </div>

            <div>
              <FormField
                label="Capacidad"
                icon={<Users size={18} />}
              >
                <input
                  type="number"
                  name="capacidad"
                  value={form.capacidad}
                  onChange={handleChange}
                  min="1"
                  step="1"
                  className={inputClass(!!errores.capacidad)}
                />
              </FormField>
              <ErrorMessage mensaje={errores.capacidad} />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Estado administrativo
              </label>

              <select
                name="estadoAdministrativo"
                value={form.estadoAdministrativo}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-400"
              >
                <option value="Activa">Activa</option>
                <option value="Mantenimiento">
                  Mantenimiento
                </option>
                <option value="Inactiva">Inactiva</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Descripción
              </label>

              <textarea
                name="descripcion"
                value={form.descripcion}
                onChange={handleChange}
                rows={4}
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-slate-400"
              />
            </div>
          </div>
        </section>

        {/* CONFIGURACIÓN DE RESERVAS */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Configuración de reservas
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Modifica las reglas y horarios de uso.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              label="Hora de apertura"
              icon={<Clock3 size={18} />}
            >
              <input
                type="time"
                name="horaInicio"
                value={form.horaInicio}
                onChange={handleChange}
                className={inputClass(!!errores.horario)}
              />
            </FormField>

            <FormField
              label="Hora de cierre"
              icon={<Clock3 size={18} />}
            >
              <input
                type="time"
                name="horaFin"
                value={form.horaFin}
                onChange={handleChange}
                className={inputClass(!!errores.horario)}
              />
            </FormField>

            {errores.horario && (
              <div className="md:col-span-2 -mt-2">
                <ErrorMessage mensaje={errores.horario} />
              </div>
            )}

            <div>
              <FormField
                label="Duración mínima"
                icon={<CalendarDays size={18} />}
              >
                <input
                  type="number"
                  name="duracionMinima"
                  value={form.duracionMinima}
                  onChange={handleChange}
                  min="1"
                  step="1"
                  className={inputClass(!!errores.duracionMinima)}
                />
              </FormField>

              <ErrorMessage mensaje={errores.duracionMinima} />
            </div>

            <div>
              <FormField
                label="Duración máxima"
                icon={<CalendarDays size={18} />}
              >
                <input
                  type="number"
                  name="duracionMaxima"
                  value={form.duracionMaxima}
                  onChange={handleChange}
                  min="1"
                  step="1"
                  className={inputClass(!!errores.duracionMaxima)}
                />
              </FormField>

              <ErrorMessage mensaje={errores.duracionMaxima} />
            </div>

            <div>
              <FormField
                label="Anticipación máxima"
                icon={<CalendarDays size={18} />}
              >
                <input
                  type="number"
                  name="anticipacionMaxima"
                  value={form.anticipacionMaxima}
                  onChange={handleChange}
                  min="1"
                  step="1"
                  className={inputClass(!!errores.anticipacionMaxima)}
                />
              </FormField>

              <ErrorMessage mensaje={errores.anticipacionMaxima} />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Requiere aprobación
              </label>

              <div className="flex min-h-[42px] items-center gap-3 rounded-xl border border-slate-200 px-4 py-2">
                <ShieldCheck
                  size={18}
                  className="shrink-0 text-slate-400"
                />

                <label className="flex cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={form.requiereAprobacion}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        requiereAprobacion: e.target.checked,
                      }))
                    }
                    className="h-4 w-4"
                  />

                  <span className="text-sm text-slate-700">
                    La reserva debe ser aprobada por administración
                  </span>
                </label>
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-400">
            Las duraciones se expresan en horas y la anticipación
            máxima en días.
          </p>
        </section>

        {/* INFORMACIÓN FINANCIERA */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Información financiera
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Modifica los cargos relacionados con la amenidad.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <FormField
                label="Costo de reserva"
                icon={<Wallet size={18} />}
              >
                <input
                  type="number"
                  name="costo"
                  value={form.costo}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  className={inputClass(!!errores.costo)}
                />
              </FormField>

              <ErrorMessage mensaje={errores.costo} />
            </div>

            <div>
              <FormField
                label="Depósito"
                icon={<Wallet size={18} />}
              >
                <input
                  type="number"
                  name="deposito"
                  value={form.deposito}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  className={inputClass(!!errores.deposito)}
                />
              </FormField>

              <ErrorMessage mensaje={errores.deposito} />
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-400">
            Usa Q0.00 cuando no exista costo o depósito.
          </p>
        </section>

        {/* BOTONES */}
        <div className="flex justify-end gap-3">
          <Link
            href={`/amenidades/${id}`}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancelar
          </Link>

          <button
            type="submit"
            disabled={guardando}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {guardando ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </form>
    </main>
  );
}

const inputClass = (tieneError = false) =>
  `w-full rounded-xl border py-2.5 pl-11 pr-4 text-sm text-slate-700 outline-none transition ${
    tieneError
      ? "border-rose-400 focus:border-rose-500"
      : "border-slate-200 focus:border-slate-400"
  }`;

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

        {children}
      </div>
    </div>
  );
}

function ErrorMessage({
  mensaje,
}: {
  mensaje?: string;
}) {
  if (!mensaje) {
    return null;
  }

  return (
    <p className="mt-1.5 text-xs font-medium text-rose-600">
      {mensaje}
    </p>
  );
}
