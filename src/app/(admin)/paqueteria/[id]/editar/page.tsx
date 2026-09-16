"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  User,
  Home,
  Truck,
  Hash,
  Package,
  FileText,
  CalendarDays,
  Clock3,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

type EstadoPaquete = "Pendiente" | "Entregado";

type Residente = {
  nombre: string;
  propiedad: string;
};

type Paquete = {
  id: number;
  residente: string;
  propiedad: string;
  empresa: string;
  guia: string;
  tipo: string;
  fechaRecepcion: string;
  horaRecepcion: string;
  recibidoPor: string;
  observaciones: string;
  estado: EstadoPaquete;
};

const residentes: Residente[] = [
  {
    nombre: "Carlos Pérez",
    propiedad: "Casa B-08",
  },
  {
    nombre: "Ana López",
    propiedad: "Casa A-15",
  },
  {
    nombre: "José Ramírez",
    propiedad: "Casa C-04",
  },
  {
    nombre: "María González",
    propiedad: "Casa D-02",
  },
];

const paquetes: Paquete[] = [
  {
    id: 1,
    residente: "Carlos Pérez",
    propiedad: "Casa B-08",
    empresa: "Cargo Expreso",
    guia: "GT-458217",
    tipo: "Paquete",
    fechaRecepcion: "2026-09-13",
    horaRecepcion: "10:35",
    recibidoPor: "Garita principal",
    observaciones: "Caja mediana.",
    estado: "Pendiente",
  },
  {
    id: 2,
    residente: "Ana López",
    propiedad: "Casa A-15",
    empresa: "Forza",
    guia: "FZ-884521",
    tipo: "Sobre",
    fechaRecepcion: "2026-09-13",
    horaRecepcion: "09:20",
    recibidoPor: "Garita principal",
    observaciones: "Sobre pequeño.",
    estado: "Entregado",
  },
  {
    id: 3,
    residente: "José Ramírez",
    propiedad: "Casa C-04",
    empresa: "Guatex",
    guia: "GX-771204",
    tipo: "Paquete",
    fechaRecepcion: "2026-09-13",
    horaRecepcion: "08:45",
    recibidoPor: "Garita principal",
    observaciones: "Paquete frágil.",
    estado: "Pendiente",
  },
  {
    id: 4,
    residente: "María González",
    propiedad: "Casa D-02",
    empresa: "DHL",
    guia: "DHL-552910",
    tipo: "Correspondencia",
    fechaRecepcion: "2026-09-12",
    horaRecepcion: "17:10",
    recibidoPor: "Garita principal",
    observaciones: "",
    estado: "Entregado",
  },
];

export default function EditarPaquetePage() {
  const params = useParams();
  const router = useRouter();

  const id = Number(params.id);

  const paqueteInicial = paquetes.find(
    (paquete) => paquete.id === id
  );

  const [errores, setErrores] = useState<Record<string, string>>(
    {}
  );

  const [form, setForm] = useState({
    residente: paqueteInicial?.residente || "",
    propiedad: paqueteInicial?.propiedad || "",
    empresa: paqueteInicial?.empresa || "",
    guia: paqueteInicial?.guia || "",
    tipo: paqueteInicial?.tipo || "Paquete",
    fechaRecepcion: paqueteInicial?.fechaRecepcion || "",
    horaRecepcion: paqueteInicial?.horaRecepcion || "",
    recibidoPor: paqueteInicial?.recibidoPor || "",
    observaciones: paqueteInicial?.observaciones || "",
  });

  if (!paqueteInicial) {
    return (
      <main className="mx-auto max-w-5xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Package
            size={40}
            className="mx-auto text-slate-300"
          />

          <h1 className="mt-4 text-xl font-semibold text-slate-900">
            Paquete no encontrado
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            El registro que intentas editar no existe.
          </p>

          <Link
            href="/paqueteria"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            <ArrowLeft size={17} />
            Volver a paquetería
          </Link>
        </div>
      </main>
    );
  }

  if (paqueteInicial.estado === "Entregado") {
    return (
      <main className="mx-auto max-w-5xl space-y-6">
        <Link
          href={`/paqueteria/${paqueteInicial.id}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft size={18} />
          Volver al detalle
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <AlertCircle size={24} />
          </div>

          <h1 className="mt-4 text-xl font-semibold text-slate-900">
            Este paquete no puede editarse
          </h1>

          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            El paquete ya fue entregado y forma parte del historial
            de entregas.
          </p>

          <Link
            href={`/paqueteria/${paqueteInicial.id}`}
            className="mt-6 inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Ver detalle
          </Link>
        </div>
      </main>
    );
  }

  const handleChange = (
    e:
      | React.ChangeEvent<HTMLInputElement>
      | React.ChangeEvent<HTMLSelectElement>
      | React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    if (name === "residente") {
      const residenteSeleccionado = residentes.find(
        (residente) => residente.nombre === value
      );

      setForm((prev) => ({
        ...prev,
        residente: value,
        propiedad: residenteSeleccionado?.propiedad || "",
      }));

      setErrores((prev) => {
        const nuevos = { ...prev };

        delete nuevos.residente;
        delete nuevos.propiedad;

        return nuevos;
      });

      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrores((prev) => {
      const nuevos = { ...prev };
      delete nuevos[name];
      return nuevos;
    });
  };

  const validarFormulario = () => {
    const nuevosErrores: Record<string, string> = {};

    if (!form.residente.trim()) {
      nuevosErrores.residente = "Selecciona un residente.";
    }

    if (!form.propiedad.trim()) {
      nuevosErrores.propiedad =
        "No se encontró una propiedad asignada al residente.";
    }

    if (!form.empresa.trim()) {
      nuevosErrores.empresa =
        "Ingresa la empresa o remitente.";
    }

    if (!form.fechaRecepcion) {
      nuevosErrores.fechaRecepcion =
        "Selecciona la fecha de recepción.";
    }

    if (!form.horaRecepcion) {
      nuevosErrores.horaRecepcion =
        "Selecciona la hora de recepción.";
    }

    if (!form.recibidoPor.trim()) {
      nuevosErrores.recibidoPor =
        "Indica quién recibió el paquete.";
    }

    setErrores(nuevosErrores);

    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!validarFormulario()) return;

    const paqueteActualizado = {
      ...paqueteInicial,
      ...form,
    };

    console.log(
      "Paquete actualizado:",
      paqueteActualizado
    );

    // Más adelante:
    // PATCH /paqueteria/:id

    router.push(`/paqueteria/${paqueteInicial.id}`);
  };

  return (
    <main className="mx-auto max-w-5xl space-y-6">
      {/* VOLVER */}
      <Link
        href={`/paqueteria/${paqueteInicial.id}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
      >
        <ArrowLeft size={18} />
        Volver al detalle
      </Link>

      {/* ENCABEZADO */}
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-slate-900">
            Editar información
          </h1>

          <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
            Pendiente
          </span>
        </div>

        <p className="mt-2 text-sm text-slate-500">
          Actualiza la información registrada del paquete.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        {/* DESTINATARIO */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">
              Destinatario
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Modifica el residente si el paquete fue asignado
              incorrectamente.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              label="Residente"
              icon={<User size={18} />}
            >
              <select
                name="residente"
                value={form.residente}
                onChange={handleChange}
                className={inputClass(
                  !!errores.residente
                )}
              >
                <option value="">
                  Selecciona un residente
                </option>

                {residentes.map((residente) => (
                  <option
                    key={residente.nombre}
                    value={residente.nombre}
                  >
                    {residente.nombre}
                  </option>
                ))}
              </select>

              <ErrorMessage
                mensaje={errores.residente}
              />
            </FormField>

            <FormField
              label="Propiedad"
              icon={<Home size={18} />}
            >
              <input
                type="text"
                value={form.propiedad}
                readOnly
                className={`${inputClass(
                  !!errores.propiedad
                )} cursor-not-allowed bg-slate-50 text-slate-500`}
              />

              <ErrorMessage
                mensaje={errores.propiedad}
              />

              <p className="mt-1.5 text-xs text-slate-400">
                Propiedad asignada al residente seleccionado.
              </p>
            </FormField>
          </div>
        </section>

        {/* INFORMACIÓN DEL PAQUETE */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">
              Información del paquete
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Actualiza los datos del envío si es necesario.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              label="Empresa o remitente"
              icon={<Truck size={18} />}
            >
              <input
                type="text"
                name="empresa"
                value={form.empresa}
                onChange={handleChange}
                placeholder="Ej. Cargo Expreso"
                className={inputClass(
                  !!errores.empresa
                )}
              />

              <ErrorMessage
                mensaje={errores.empresa}
              />
            </FormField>

            <FormField
              label="Número de guía"
              icon={<Hash size={18} />}
            >
              <input
                type="text"
                name="guia"
                value={form.guia}
                onChange={handleChange}
                placeholder="Ej. GT-458217"
                className={inputClass()}
              />
            </FormField>

            <FormField
              label="Tipo"
              icon={<Package size={18} />}
            >
              <select
                name="tipo"
                value={form.tipo}
                onChange={handleChange}
                className={inputClass()}
              >
                <option value="Paquete">
                  Paquete
                </option>

                <option value="Sobre">
                  Sobre
                </option>

                <option value="Correspondencia">
                  Correspondencia
                </option>

                <option value="Otro">
                  Otro
                </option>
              </select>
            </FormField>
          </div>

          <div className="mt-5">
            <FormField
              label="Observaciones"
              icon={<FileText size={18} />}
            >
              <textarea
                name="observaciones"
                value={form.observaciones}
                onChange={handleChange}
                rows={4}
                placeholder="Ej. Caja mediana, paquete frágil..."
                className={`${inputClass()} resize-none`}
              />
            </FormField>
          </div>
        </section>

        {/* RECEPCIÓN */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">
              Recepción
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Corrige los datos registrados durante la recepción.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <FormField
              label="Fecha de recepción"
              icon={<CalendarDays size={18} />}
            >
              <input
                type="date"
                name="fechaRecepcion"
                value={form.fechaRecepcion}
                onChange={handleChange}
                className={inputClass(
                  !!errores.fechaRecepcion
                )}
              />

              <ErrorMessage
                mensaje={errores.fechaRecepcion}
              />
            </FormField>

            <FormField
              label="Hora de recepción"
              icon={<Clock3 size={18} />}
            >
              <input
                type="time"
                name="horaRecepcion"
                value={form.horaRecepcion}
                onChange={handleChange}
                className={inputClass(
                  !!errores.horaRecepcion
                )}
              />

              <ErrorMessage
                mensaje={errores.horaRecepcion}
              />
            </FormField>

            <FormField
              label="Recibido por"
              icon={<ShieldCheck size={18} />}
            >
              <input
                type="text"
                name="recibidoPor"
                value={form.recibidoPor}
                onChange={handleChange}
                className={inputClass(
                  !!errores.recibidoPor
                )}
              />

              <ErrorMessage
                mensaje={errores.recibidoPor}
              />
            </FormField>
          </div>
        </section>

        {/* AVISO */}
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-sm font-medium text-amber-800">
            Este paquete continúa pendiente de entrega.
          </p>

          <p className="mt-1 text-xs text-amber-700">
            La edición modifica únicamente la información del
            registro; no cambia su estado.
          </p>
        </div>

        {/* BOTONES */}
        <div className="flex justify-end gap-3">
          <Link
            href={`/paqueteria/${paqueteInicial.id}`}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancelar
          </Link>

          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Guardar cambios
          </button>
        </div>
      </form>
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
        <div className="pointer-events-none absolute left-3 top-[13px] z-10 text-slate-400">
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
  if (!mensaje) return null;

  return (
    <p className="mt-1.5 text-xs font-medium text-rose-600">
      {mensaje}
    </p>
  );
}

function inputClass(tieneError = false) {
  return `w-full rounded-xl border py-2.5 pl-11 pr-4 text-sm text-slate-700 outline-none transition ${
    tieneError
      ? "border-rose-400 focus:border-rose-500"
      : "border-slate-200 focus:border-slate-400"
  }`;
}