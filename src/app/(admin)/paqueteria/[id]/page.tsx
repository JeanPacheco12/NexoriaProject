"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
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
  Pencil,
  CheckCircle2,
  X,
} from "lucide-react";

type EstadoPaquete = "Pendiente" | "Entregado";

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

  fechaEntrega?: string;
  horaEntrega?: string;
  entregadoA?: string;
  entregadoPor?: string;
};

const paquetes: Paquete[] = [
  {
    id: 1,
    residente: "Carlos Pérez",
    propiedad: "Casa B-08",
    empresa: "Cargo Expreso",
    guia: "GT-458217",
    tipo: "Paquete",
    fechaRecepcion: "13/09/2026",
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
    fechaRecepcion: "13/09/2026",
    horaRecepcion: "09:20",
    recibidoPor: "Garita principal",
    observaciones: "Sobre pequeño.",
    estado: "Entregado",
    fechaEntrega: "13/09/2026",
    horaEntrega: "11:05",
    entregadoA: "Ana López",
    entregadoPor: "Garita principal",
  },
  {
    id: 3,
    residente: "José Ramírez",
    propiedad: "Casa C-04",
    empresa: "Guatex",
    guia: "GX-771204",
    tipo: "Paquete",
    fechaRecepcion: "13/09/2026",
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
    fechaRecepcion: "12/09/2026",
    horaRecepcion: "17:10",
    recibidoPor: "Garita principal",
    observaciones: "",
    estado: "Entregado",
    fechaEntrega: "13/09/2026",
    horaEntrega: "08:15",
    entregadoA: "María González",
    entregadoPor: "Garita principal",
  },
];

export default function DetallePaquetePage() {
  const params = useParams();

  const id = Number(params.id);

  const paqueteInicial = paquetes.find(
    (paquete) => paquete.id === id
  );

  const [paquete, setPaquete] = useState<Paquete | null>(
    paqueteInicial || null
  );

  const [mostrarModalEntrega, setMostrarModalEntrega] =
    useState(false);

  const [errores, setErrores] = useState<Record<string, string>>(
    {}
  );

  const [entrega, setEntrega] = useState({
    entregadoA: "",
    fechaEntrega: "",
    horaEntrega: "",
    entregadoPor: "",
  });

  if (!paquete) {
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
            El registro solicitado no existe.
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

  const abrirModalEntrega = () => {
    const ahora = new Date();

    const fecha = ahora.toISOString().split("T")[0];

    const hora = ahora.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    setEntrega({
      entregadoA: paquete.residente,
      fechaEntrega: fecha,
      horaEntrega: hora,
      entregadoPor: "Garita principal",
    });

    setErrores({});
    setMostrarModalEntrega(true);
  };

  const cerrarModalEntrega = () => {
    setMostrarModalEntrega(false);
    setErrores({});
  };

  const handleEntregaChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;

    setEntrega((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrores((prev) => {
      const nuevos = { ...prev };
      delete nuevos[name];
      return nuevos;
    });
  };

  const validarEntrega = () => {
    const nuevosErrores: Record<string, string> = {};

    if (!entrega.entregadoA.trim()) {
      nuevosErrores.entregadoA =
        "Indica quién recibió el paquete.";
    }

    if (!entrega.fechaEntrega) {
      nuevosErrores.fechaEntrega =
        "Selecciona la fecha de entrega.";
    }

    if (!entrega.horaEntrega) {
      nuevosErrores.horaEntrega =
        "Selecciona la hora de entrega.";
    }

    if (!entrega.entregadoPor.trim()) {
      nuevosErrores.entregadoPor =
        "Indica quién realizó la entrega.";
    }

    setErrores(nuevosErrores);

    return Object.keys(nuevosErrores).length === 0;
  };

  const confirmarEntrega = () => {
    if (!validarEntrega()) return;

    setPaquete((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        estado: "Entregado",
        entregadoA: entrega.entregadoA,
        fechaEntrega: convertirFecha(entrega.fechaEntrega),
        horaEntrega: entrega.horaEntrega,
        entregadoPor: entrega.entregadoPor,
      };
    });

    // Más adelante:
    // PATCH /paqueteria/:id/entregar

    setMostrarModalEntrega(false);
  };

  return (
    <main className="mx-auto max-w-5xl space-y-6">
      {/* VOLVER */}
      <Link
        href="/paqueteria"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
      >
        <ArrowLeft size={18} />
        Volver a paquetería
      </Link>

      {/* ENCABEZADO */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">
              Detalle del paquete
            </h1>

            <EstadoBadge estado={paquete.estado} />
          </div>

          <p className="mt-2 text-sm text-slate-500">
            {paquete.residente} · {paquete.propiedad}
          </p>
        </div>

        {paquete.estado === "Pendiente" && (
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/paqueteria/${paquete.id}/editar`}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Pencil size={17} />
              Editar información
            </Link>

            <button
              onClick={abrirModalEntrega}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700"
            >
              <CheckCircle2 size={17} />
              Marcar como entregado
            </button>
          </div>
        )}
      </div>

      {/* DESTINATARIO */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-900">
            Destinatario
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Información del residente al que pertenece el envío.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Dato
            icon={<User size={18} />}
            etiqueta="Residente"
            valor={paquete.residente}
          />

          <Dato
            icon={<Home size={18} />}
            etiqueta="Propiedad"
            valor={paquete.propiedad}
          />
        </div>
      </section>

      {/* INFORMACIÓN DEL PAQUETE */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-900">
            Información del paquete
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Datos registrados al momento de recibir el envío.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Dato
            icon={<Truck size={18} />}
            etiqueta="Empresa o remitente"
            valor={paquete.empresa}
          />

          <Dato
            icon={<Hash size={18} />}
            etiqueta="Número de guía"
            valor={paquete.guia || "Sin número de guía"}
          />

          <Dato
            icon={<Package size={18} />}
            etiqueta="Tipo"
            valor={paquete.tipo}
          />
        </div>

        <div className="mt-6 border-t border-slate-100 pt-6">
          <div className="flex gap-3">
            <div className="mt-0.5 rounded-lg bg-slate-100 p-2 text-slate-500">
              <FileText size={18} />
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Observaciones
              </p>

              <p className="mt-1 text-sm text-slate-700">
                {paquete.observaciones ||
                  "Sin observaciones registradas."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* RECEPCIÓN */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-900">
            Recepción
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Información registrada cuando el paquete ingresó.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Dato
            icon={<CalendarDays size={18} />}
            etiqueta="Fecha de recepción"
            valor={paquete.fechaRecepcion}
          />

          <Dato
            icon={<Clock3 size={18} />}
            etiqueta="Hora de recepción"
            valor={paquete.horaRecepcion}
          />

          <Dato
            icon={<ShieldCheck size={18} />}
            etiqueta="Recibido por"
            valor={paquete.recibidoPor}
          />
        </div>
      </section>

      {/* ENTREGA */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-900">
            Estado de entrega
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Seguimiento de la entrega del paquete al residente.
          </p>
        </div>

        {paquete.estado === "Pendiente" ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
            <div className="flex gap-3">
              <Clock3
                size={20}
                className="mt-0.5 shrink-0 text-amber-600"
              />

              <div>
                <p className="text-sm font-semibold text-amber-800">
                  Pendiente de entrega
                </p>

                <p className="mt-1 text-sm text-amber-700">
                  El paquete permanece pendiente de ser retirado
                  por el residente.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4">
              <div className="flex gap-3">
                <CheckCircle2
                  size={20}
                  className="mt-0.5 shrink-0 text-emerald-600"
                />

                <div>
                  <p className="text-sm font-semibold text-emerald-800">
                    Paquete entregado
                  </p>

                  <p className="mt-1 text-sm text-emerald-700">
                    El paquete ya fue entregado y forma parte del
                    historial.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <Dato
                icon={<CalendarDays size={18} />}
                etiqueta="Fecha de entrega"
                valor={paquete.fechaEntrega || "-"}
              />

              <Dato
                icon={<Clock3 size={18} />}
                etiqueta="Hora de entrega"
                valor={paquete.horaEntrega || "-"}
              />

              <Dato
                icon={<User size={18} />}
                etiqueta="Entregado a"
                valor={paquete.entregadoA || "-"}
              />

              <Dato
                icon={<ShieldCheck size={18} />}
                etiqueta="Entregado por"
                valor={paquete.entregadoPor || "-"}
              />
            </div>
          </div>
        )}
      </section>

      {/* MODAL DE ENTREGA */}
      {mostrarModalEntrega && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            {/* CABECERA */}
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Confirmar entrega
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Registra los datos de entrega antes de
                  confirmar.
                </p>
              </div>

              <button
                onClick={cerrarModalEntrega}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={19} />
              </button>
            </div>

            {/* CONTENIDO */}
            <div className="space-y-5 p-6">
              <div className="rounded-xl bg-slate-50 px-4 py-3">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Paquete
                </p>

                <p className="mt-1 text-sm font-medium text-slate-800">
                  {paquete.residente} · {paquete.propiedad}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {paquete.empresa}
                  {paquete.guia
                    ? ` · ${paquete.guia}`
                    : ""}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Entregado a
                </label>

                <input
                  type="text"
                  name="entregadoA"
                  value={entrega.entregadoA}
                  onChange={handleEntregaChange}
                  className={inputClass(
                    !!errores.entregadoA
                  )}
                />

                <ErrorMessage
                  mensaje={errores.entregadoA}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Fecha
                  </label>

                  <input
                    type="date"
                    name="fechaEntrega"
                    value={entrega.fechaEntrega}
                    onChange={handleEntregaChange}
                    className={inputClass(
                      !!errores.fechaEntrega
                    )}
                  />

                  <ErrorMessage
                    mensaje={errores.fechaEntrega}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Hora
                  </label>

                  <input
                    type="time"
                    name="horaEntrega"
                    value={entrega.horaEntrega}
                    onChange={handleEntregaChange}
                    className={inputClass(
                      !!errores.horaEntrega
                    )}
                  />

                  <ErrorMessage
                    mensaje={errores.horaEntrega}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Entregado por
                </label>

                <input
                  type="text"
                  name="entregadoPor"
                  value={entrega.entregadoPor}
                  onChange={handleEntregaChange}
                  className={inputClass(
                    !!errores.entregadoPor
                  )}
                />

                <ErrorMessage
                  mensaje={errores.entregadoPor}
                />
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                <p className="text-xs text-amber-700">
                  Una vez confirmado, el paquete quedará
                  registrado como entregado y pasará al historial.
                </p>
              </div>
            </div>

            {/* BOTONES */}
            <div className="flex justify-end gap-3 border-t border-slate-100 p-6">
              <button
                onClick={cerrarModalEntrega}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Cancelar
              </button>

              <button
                onClick={confirmarEntrega}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700"
              >
                <CheckCircle2 size={17} />
                Confirmar entrega
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function Dato({
  icon,
  etiqueta,
  valor,
}: {
  icon: React.ReactNode;
  etiqueta: string;
  valor: string;
}) {
  return (
    <div className="flex gap-3">
      <div className="mt-0.5 rounded-lg bg-slate-100 p-2 text-slate-500">
        {icon}
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          {etiqueta}
        </p>

        <p className="mt-1 text-sm font-medium text-slate-700">
          {valor}
        </p>
      </div>
    </div>
  );
}

function EstadoBadge({
  estado,
}: {
  estado: EstadoPaquete;
}) {
  const estilos = {
    Pendiente: "bg-amber-50 text-amber-700",
    Entregado: "bg-emerald-50 text-emerald-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${estilos[estado]}`}
    >
      {estado}
    </span>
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
  return `w-full rounded-xl border px-4 py-2.5 text-sm text-slate-700 outline-none transition ${
    tieneError
      ? "border-rose-400 focus:border-rose-500"
      : "border-slate-200 focus:border-slate-400"
  }`;
}

function convertirFecha(fecha: string) {
  if (!fecha) return "";

  const [anio, mes, dia] = fecha.split("-");

  return `${dia}/${mes}/${anio}`;
}