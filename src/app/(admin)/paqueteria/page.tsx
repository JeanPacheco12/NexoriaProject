"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Package,
  Clock3,
  CheckCircle2,
  CalendarDays,
  MoreVertical,
  X,
} from "lucide-react";

type EstadoPaquete = "Pendiente" | "Entregado";

type Paquete = {
  id: number;
  residente: string;
  propiedad: string;
  empresa: string;
  guia: string;
  fechaRecepcion: string;
  horaRecepcion: string;
  recibidoPor: string;
  estado: EstadoPaquete;

  fechaEntrega?: string;
  horaEntrega?: string;
  entregadoA?: string;
  entregadoPor?: string;
};

type PosicionMenu = {
  top: number;
  right: number;
};

const paquetesIniciales: Paquete[] = [
  {
    id: 1,
    residente: "Carlos Pérez",
    propiedad: "Casa B-08",
    empresa: "Cargo Expreso",
    guia: "GT-458217",
    fechaRecepcion: "13/09/2026",
    horaRecepcion: "10:35",
    recibidoPor: "Garita principal",
    estado: "Pendiente",
  },
  {
    id: 2,
    residente: "Ana López",
    propiedad: "Casa A-15",
    empresa: "Forza",
    guia: "FZ-884521",
    fechaRecepcion: "13/09/2026",
    horaRecepcion: "09:20",
    recibidoPor: "Garita principal",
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
    fechaRecepcion: "13/09/2026",
    horaRecepcion: "08:45",
    recibidoPor: "Garita principal",
    estado: "Pendiente",
  },
  {
    id: 4,
    residente: "María González",
    propiedad: "Casa D-02",
    empresa: "DHL",
    guia: "DHL-552910",
    fechaRecepcion: "12/09/2026",
    horaRecepcion: "17:10",
    recibidoPor: "Garita principal",
    estado: "Entregado",
    fechaEntrega: "13/09/2026",
    horaEntrega: "08:15",
    entregadoA: "María González",
    entregadoPor: "Garita principal",
  },
];

export default function PaqueteriaPage() {
  const [paquetes, setPaquetes] = useState(paquetesIniciales);

  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");

  const [menuAbierto, setMenuAbierto] =
    useState<number | null>(null);

  const [posicionMenu, setPosicionMenu] =
    useState<PosicionMenu | null>(null);

  const [paqueteEntrega, setPaqueteEntrega] =
    useState<Paquete | null>(null);

  const [mostrarModalEntrega, setMostrarModalEntrega] =
    useState(false);

  const [errores, setErrores] =
    useState<Record<string, string>>({});

  const [entrega, setEntrega] = useState({
    entregadoA: "",
    fechaEntrega: "",
    horaEntrega: "",
    entregadoPor: "",
  });

  const paquetesFiltrados = paquetes.filter((paquete) => {
    const texto = busqueda.toLowerCase();

    const coincideBusqueda =
      paquete.residente.toLowerCase().includes(texto) ||
      paquete.propiedad.toLowerCase().includes(texto) ||
      paquete.guia.toLowerCase().includes(texto) ||
      paquete.empresa.toLowerCase().includes(texto);

    const coincideEstado =
      filtroEstado === "Todos" ||
      paquete.estado === filtroEstado;

    return coincideBusqueda && coincideEstado;
  });

  const pendientes = paquetes.filter(
    (paquete) => paquete.estado === "Pendiente"
  ).length;

  const recibidosHoy = paquetes.filter(
    (paquete) =>
      paquete.fechaRecepcion === "13/09/2026"
  ).length;

  const entregadosHoy = paquetes.filter(
    (paquete) =>
      paquete.fechaEntrega === "13/09/2026"
  ).length;

  const total = paquetes.length;

  const paqueteSeleccionado = paquetes.find(
    (paquete) => paquete.id === menuAbierto
  );

  const abrirMenu = (
    paqueteId: number,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (menuAbierto === paqueteId) {
      cerrarMenu();
      return;
    }

    const rect =
      event.currentTarget.getBoundingClientRect();

    const paquete = paquetes.find(
      (item) => item.id === paqueteId
    );

    const altoMenu =
      paquete?.estado === "Pendiente" ? 132 : 52;

    let top = rect.bottom + 6;

    if (
      top + altoMenu >
      window.innerHeight - 16
    ) {
      top = rect.top - altoMenu - 6;
    }

    setPosicionMenu({
      top,
      right: window.innerWidth - rect.right,
    });

    setMenuAbierto(paqueteId);
  };

  const cerrarMenu = () => {
    setMenuAbierto(null);
    setPosicionMenu(null);
  };

  const abrirModalEntrega = (paquete: Paquete) => {
    const ahora = new Date();

    const fecha = ahora
      .toISOString()
      .split("T")[0];

    const hora = ahora.toLocaleTimeString(
      "en-GB",
      {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }
    );

    setPaqueteEntrega(paquete);

    setEntrega({
      entregadoA: paquete.residente,
      fechaEntrega: fecha,
      horaEntrega: hora,
      entregadoPor: "Garita principal",
    });

    setErrores({});
    setMostrarModalEntrega(true);
    cerrarMenu();
  };

  const cerrarModalEntrega = () => {
    setMostrarModalEntrega(false);
    setPaqueteEntrega(null);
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
    const nuevosErrores: Record<string, string> =
      {};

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

    return (
      Object.keys(nuevosErrores).length === 0
    );
  };

  const confirmarEntrega = () => {
    if (!paqueteEntrega) return;

    if (!validarEntrega()) return;

    setPaquetes((prev) =>
      prev.map((paquete) =>
        paquete.id === paqueteEntrega.id
          ? {
              ...paquete,
              estado: "Entregado",
              entregadoA:
                entrega.entregadoA,
              fechaEntrega:
                convertirFecha(
                  entrega.fechaEntrega
                ),
              horaEntrega:
                entrega.horaEntrega,
              entregadoPor:
                entrega.entregadoPor,
            }
          : paquete
      )
    );

    console.log("Entrega registrada:", {
      paqueteId: paqueteEntrega.id,
      ...entrega,
    });

    // Más adelante:
    // PATCH /paqueteria/:id/entregar

    cerrarModalEntrega();
  };

  return (
    <main className="space-y-6">
      {/* ENCABEZADO */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Paquetería
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Controla la recepción y entrega de
            paquetes y correspondencia.
          </p>
        </div>

        <Link
          href="/paqueteria/nuevo"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium !text-white transition hover:bg-slate-800"
        >
          <Plus size={18} />
          Registrar paquete
        </Link>
      </div>

      {/* RESUMEN */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ResumenCard
          icon={<Clock3 size={20} />}
          titulo="Pendientes"
          valor={pendientes}
        />

        <ResumenCard
          icon={<Package size={20} />}
          titulo="Recibidos hoy"
          valor={recibidosHoy}
        />

        <ResumenCard
          icon={<CheckCircle2 size={20} />}
          titulo="Entregados hoy"
          valor={entregadosHoy}
        />

        <ResumenCard
          icon={<CalendarDays size={20} />}
          titulo="Total registrados"
          valor={total}
        />
      </section>

      {/* BÚSQUEDA */}
      <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={busqueda}
            onChange={(e) =>
              setBusqueda(e.target.value)
            }
            placeholder="Buscar por residente, propiedad, empresa o guía..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-slate-400"
          />
        </div>

        <select
          value={filtroEstado}
          onChange={(e) =>
            setFiltroEstado(e.target.value)
          }
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-400"
        >
          <option value="Todos">
            Todos los estados
          </option>

          <option value="Pendiente">
            Pendientes
          </option>

          <option value="Entregado">
            Entregados
          </option>
        </select>
      </section>

      {/* TABLA */}
      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Residente
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Propiedad
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Empresa
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Recibido
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Estado
                </th>

                <th className="w-16 px-5 py-3" />
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {paquetesFiltrados.map(
                (paquete) => (
                  <tr
                    key={paquete.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-slate-900">
                        {paquete.residente}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Guía:{" "}
                        {paquete.guia ||
                          "Sin guía"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {paquete.propiedad}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {paquete.empresa}
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm text-slate-700">
                        {
                          paquete.fechaRecepcion
                        }
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {
                          paquete.horaRecepcion
                        }
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <EstadoBadge
                        estado={
                          paquete.estado
                        }
                      />
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={(event) =>
                          abrirMenu(
                            paquete.id,
                            event
                          )
                        }
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
                      >
                        <MoreVertical
                          size={18}
                        />
                      </button>
                    </td>
                  </tr>
                )
              )}

              {paquetesFiltrados.length ===
                0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center"
                  >
                    <Package
                      size={32}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-3 text-sm font-medium text-slate-700">
                      No se encontraron
                      paquetes
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Intenta cambiar la
                      búsqueda o los filtros.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* MENÚ DE ACCIONES */}
      {menuAbierto &&
        posicionMenu &&
        paqueteSeleccionado && (
          <>
            <button
              onClick={cerrarMenu}
              className="fixed inset-0 z-40 cursor-default"
              aria-label="Cerrar menú"
            />

            <div
              className="fixed z-50 w-[220px] rounded-xl border border-slate-200 bg-white py-1 shadow-xl"
              style={{
                top: posicionMenu.top,
                right: posicionMenu.right,
              }}
            >
              <Link
                href={`/paqueteria/${paqueteSeleccionado.id}`}
                onClick={cerrarMenu}
                className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                Ver detalle
              </Link>

              {paqueteSeleccionado.estado ===
                "Pendiente" && (
                <>
                  <Link
                    href={`/paqueteria/${paqueteSeleccionado.id}/editar`}
                    onClick={cerrarMenu}
                    className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    Editar información
                  </Link>

                  <div className="my-1 border-t border-slate-100" />

                  <button
                    onClick={() =>
                      abrirModalEntrega(
                        paqueteSeleccionado
                      )
                    }
                    className="block w-full px-4 py-2 text-left text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                  >
                    Marcar como entregado
                  </button>
                </>
              )}
            </div>
          </>
        )}

      {/* MODAL DE ENTREGA */}
      {mostrarModalEntrega &&
        paqueteEntrega && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
              {/* CABECERA */}
              <div className="flex items-start justify-between border-b border-slate-100 p-6">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Confirmar entrega
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Registra los datos de
                    entrega antes de confirmar.
                  </p>
                </div>

                <button
                  onClick={
                    cerrarModalEntrega
                  }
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
                    {
                      paqueteEntrega.residente
                    }{" "}
                    ·{" "}
                    {
                      paqueteEntrega.propiedad
                    }
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {
                      paqueteEntrega.empresa
                    }

                    {paqueteEntrega.guia
                      ? ` · ${paqueteEntrega.guia}`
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
                    value={
                      entrega.entregadoA
                    }
                    onChange={
                      handleEntregaChange
                    }
                    className={inputClass(
                      !!errores.entregadoA
                    )}
                  />

                  <ErrorMessage
                    mensaje={
                      errores.entregadoA
                    }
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
                      value={
                        entrega.fechaEntrega
                      }
                      onChange={
                        handleEntregaChange
                      }
                      className={inputClass(
                        !!errores.fechaEntrega
                      )}
                    />

                    <ErrorMessage
                      mensaje={
                        errores.fechaEntrega
                      }
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Hora
                    </label>

                    <input
                      type="time"
                      name="horaEntrega"
                      value={
                        entrega.horaEntrega
                      }
                      onChange={
                        handleEntregaChange
                      }
                      className={inputClass(
                        !!errores.horaEntrega
                      )}
                    />

                    <ErrorMessage
                      mensaje={
                        errores.horaEntrega
                      }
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
                    value={
                      entrega.entregadoPor
                    }
                    onChange={
                      handleEntregaChange
                    }
                    className={inputClass(
                      !!errores.entregadoPor
                    )}
                  />

                  <ErrorMessage
                    mensaje={
                      errores.entregadoPor
                    }
                  />
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                  <p className="text-xs text-amber-700">
                    Una vez confirmado, el
                    paquete quedará registrado
                    como entregado y pasará al
                    historial.
                  </p>
                </div>
              </div>

              {/* BOTONES */}
              <div className="flex justify-end gap-3 border-t border-slate-100 p-6">
                <button
                  onClick={
                    cerrarModalEntrega
                  }
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Cancelar
                </button>

                <button
                  onClick={
                    confirmarEntrega
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700"
                >
                  <CheckCircle2
                    size={17}
                  />
                  Confirmar entrega
                </button>
              </div>
            </div>
          </div>
        )}
    </main>
  );
}

function ResumenCard({
  icon,
  titulo,
  valor,
}: {
  icon: React.ReactNode;
  titulo: string;
  valor: number;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">
            {titulo}
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {valor}
          </p>
        </div>

        <div className="rounded-xl bg-slate-100 p-3 text-slate-500">
          {icon}
        </div>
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
    Pendiente:
      "bg-amber-50 text-amber-700",
    Entregado:
      "bg-emerald-50 text-emerald-700",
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

function inputClass(
  tieneError = false
) {
  return `w-full rounded-xl border px-4 py-2.5 text-sm text-slate-700 outline-none transition ${
    tieneError
      ? "border-rose-400 focus:border-rose-500"
      : "border-slate-200 focus:border-slate-400"
  }`;
}

function convertirFecha(fecha: string) {
  if (!fecha) return "";

  const [anio, mes, dia] =
    fecha.split("-");

  return `${dia}/${mes}/${anio}`;
}