
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Car,
  Cat,
  Home,
  Mail,
  Pencil,
  Phone,
  UserRound,
  X,
  Save,
} from "lucide-react";

interface Residente {
  id_usuario: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string | null;
  dpi: string | null;
  estado: string;
  tipo_residente: string;
}

interface PropiedadAsociada {
  id: number;
  code: string;
  type: string;
  torre_bloque: string | null;
  fecha_ingreso: string;
}

interface Vehiculo {
  id_vehiculo: number;
  placa: string;
  marca: string | null;
  modelo: string | null;
  color: string | null;
  tipo_vehiculo: string | null;
}

interface Mascota {
  id_mascota: number;
  nombre: string;
  especie: string;
  raza: string | null;
  color: string | null;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function ResidentDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [residente, setResidente] = useState<Residente | null>(null);
  const [propiedades, setPropiedades] = useState<PropiedadAsociada[]>([]);
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [mascotas, setMascotas] = useState<Mascota[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState<"vehiculo" | "mascota" | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [errorModal, setErrorModal] = useState("");
  const [nuevoVehiculo, setNuevoVehiculo] = useState({
    placa: "",
    marca: "",
    modelo: "",
    color: "",
    tipo_vehiculo: ""
  });
  const [nuevaMascota, setNuevaMascota] = useState({
    nombre: "",
    especie: "",
    raza: "",
    color: ""
  });

  // Obtener información del residente y sus propiedades
  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();

    const cargarDatos = async () => {
      try {
        setCargando(true);
        setError("");
        const opciones: RequestInit = {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal
        };

        const [resResidente, resPropiedades, resVehiculos, resMascotas] = await Promise.all([
          fetch(`${API_URL}/api/residentes/${id}`, opciones),
          fetch(`${API_URL}/api/residentes/${id}/propiedades`, opciones),
          fetch(`${API_URL}/api/residentes/${id}/vehiculos`, opciones),
          fetch(`${API_URL}/api/residentes/${id}/mascotas`, opciones)
        ]);

        if (resResidente.status === 401) {
          throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
        }
        if (resResidente.status === 403) {
          throw new Error("No tienes permisos para consultar este residente.");
        }
        if (resResidente.status === 404) {
          throw new Error("El residente no existe.");
        }
        if (!resResidente.ok) {
          throw new Error("No se pudo consultar la información del residente.");
        }

        const datosResidente: Residente = await resResidente.json();
        const datosPropiedades = resPropiedades.ok ? await resPropiedades.json() : [];
        const datosVehiculos = resVehiculos.ok ? await resVehiculos.json() : [];
        const datosMascotas = resMascotas.ok ? await resMascotas.json() : [];

        if (controller.signal.aborted) return;

        setResidente(datosResidente);
        setPropiedades(Array.isArray(datosPropiedades) ? datosPropiedades : []);
        setVehiculos(Array.isArray(datosVehiculos) ? datosVehiculos : []);
        setMascotas(Array.isArray(datosMascotas) ? datosMascotas : []);

        if (!resPropiedades.ok || !resVehiculos.ok || !resMascotas.ok) {
          setError("Algunos datos de propiedades, vehículos o mascotas no pudieron cargarse.");
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Error al cargar residente:", err);
        setError(err instanceof Error ? err.message : "Error de conexión con el servidor.");
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    };

    cargarDatos();
    return () => controller.abort();
  }, [id]);

  // Abrir formulario
  const abrirModal = (tipo: "vehiculo" | "mascota") => {
    setErrorModal("");
    setModal(tipo);
  };

  // Registrar nuevo vehículo
  const guardarVehiculo = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (guardando) return;
    setGuardando(true);
    setErrorModal("");

    try {
      const respuesta = await fetch(`${API_URL}/api/residentes/${id}/vehiculos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
          ...nuevoVehiculo,
          placa: nuevoVehiculo.placa.trim().toUpperCase()
        })
      });
      const datos = await respuesta.json().catch(() => null);

      if (!respuesta.ok) {
        throw new Error(datos?.error || "No se pudo registrar el vehículo.");
      }

      setVehiculos((anteriores) => [...anteriores, datos]);
      setNuevoVehiculo({
        placa: "",
        marca: "",
        modelo: "",
        color: "",
        tipo_vehiculo: ""
      });
      setModal(null);
    } catch (err) {
      console.error("Error al registrar vehículo:", err);
      setErrorModal(err instanceof Error ? err.message : "Error de conexión.");
    } finally {
      setGuardando(false);
    }
  };

  // Registrar nueva mascota
  const guardarMascota = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (guardando) return;
    setGuardando(true);
    setErrorModal("");

    try {
      const respuesta = await fetch(`${API_URL}/api/residentes/${id}/mascotas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
          nombre: nuevaMascota.nombre.trim(),
          especie: nuevaMascota.especie.trim(),
          raza: nuevaMascota.raza.trim(),
          color: nuevaMascota.color.trim()
        })
      });
      const datos = await respuesta.json().catch(() => null);

      if (!respuesta.ok) {
        throw new Error(datos?.error || "No se pudo registrar la mascota.");
      }

      setMascotas((anteriores) => [...anteriores, datos]);
      setNuevaMascota({
        nombre: "",
        especie: "",
        raza: "",
        color: ""
      });
      setModal(null);
    } catch (err) {
      console.error("Error al registrar mascota:", err);
      setErrorModal(err instanceof Error ? err.message : "Error de conexión.");
    } finally {
      setGuardando(false);
    }
  };

  const nombreCompleto = residente
    ? `${residente.nombre} ${residente.apellido}`
    : "";

  const iniciales = nombreCompleto
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const tipoResidente = residente?.tipo_residente === "PROPIETARIO"
    ? "Propietario"
    : residente?.tipo_residente === "INQUILINO"
      ? "Inquilino"
      : residente?.tipo_residente || "Sin definir";

  const estado = residente?.estado === "ACTIVO"
    ? "Activo"
    : residente?.estado === "INACTIVO"
      ? "Inactivo"
      : "Sin definir";

  const nombrePropiedades = propiedades.length > 0
    ? propiedades.map((propiedad) => propiedad.code).join(", ")
    : "Propiedad por asignar";

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="mx-auto max-w-7xl">
        {/* Volver */}
        <Link
          href="/residentes"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium !text-slate-500 no-underline transition hover:!text-slate-800"
        >
          <ArrowLeft size={17} />
          Volver a residentes
        </Link>

        {cargando ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Cargando información del residente...
          </div>
        ) : !residente ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {error || "No se encontró información del residente."}
          </div>
        ) : (
          <>
            {error && (
              <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
                {error}
              </div>
            )}

            {/* Encabezado */}
            <div className="mb-8 flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-lg font-semibold text-blue-700">
                  {iniciales}
                </div>
                <div>
                  <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-semibold text-slate-900">
                      {nombreCompleto}
                    </h1>
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                      estado === "Activo"
                        ? "bg-green-50 text-green-700"
                        : "bg-slate-100 text-slate-600"
                    }`}>
                      {estado}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {tipoResidente} · {nombrePropiedades}
                  </p>
                </div>
              </div>
              <Link
                href={`/residentes/${id}/editar`}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium !text-slate-700 no-underline transition hover:bg-slate-50"
              >
                <Pencil size={17} />
                Editar residente
              </Link>
            </div>

            {/* Información principal */}
            <div className="grid gap-6 lg:grid-cols-3">
              <section className="rounded-2xl border border-slate-200 bg-white lg:col-span-2">
                <div className="border-b border-slate-200 px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <UserRound size={20} />
                    </div>
                    <div>
                      <h2 className="font-semibold text-slate-900">
                        Información personal
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Datos registrados del residente.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="grid gap-6 p-6 md:grid-cols-2">
                  <InfoItem
                    icon={<UserRound size={18} />}
                    label="Nombre completo"
                    value={nombreCompleto}
                  />
                  <InfoItem
                    icon={<Phone size={18} />}
                    label="Teléfono"
                    value={residente.telefono || "Sin registrar"}
                  />
                  <InfoItem
                    icon={<Mail size={18} />}
                    label="Correo electrónico"
                    value={residente.correo || "Sin registrar"}
                  />
                  <InfoItem
                    icon={<BadgeCheck size={18} />}
                    label="Documento de identificación (DPI)"
                    value={residente.dpi || "Sin registrar"}
                  />
                </div>
              </section>

              {/* Propiedades */}
              <section className="rounded-2xl border border-slate-200 bg-white">
                <div className="border-b border-slate-200 px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <Home size={20} />
                    </div>
                    <h2 className="font-semibold text-slate-900">
                      Propiedad
                    </h2>
                  </div>
                </div>
                <div className="divide-y divide-slate-100">
                  {propiedades.length === 0 ? (
                    <div className="p-6">
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                        Propiedad asociada
                      </p>
                      <p className="mt-2 text-lg font-semibold text-slate-900">
                        Por asignar
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {tipoResidente}
                      </p>
                      <p className="mt-5 border-t border-slate-100 pt-5 text-sm text-slate-500">
                        No hay propiedades asociadas actualmente.
                      </p>
                    </div>
                  ) : (
                    propiedades.map((propiedad) => (
                      <div key={propiedad.id} className="p-6">
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                          Propiedad asociada
                        </p>
                        <p className="mt-2 text-lg font-semibold text-slate-900">
                          {propiedad.code}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {propiedad.type}
                          {propiedad.torre_bloque ? ` · ${propiedad.torre_bloque}` : ""}
                        </p>
                        <div className="mt-5 border-t border-slate-100 pt-5">
                          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                            Fecha de ingreso
                          </p>
                          <p className="mt-2 text-sm font-medium text-slate-700">
                            {propiedad.fecha_ingreso
                              ? propiedad.fecha_ingreso.split("-").reverse().join("/")
                              : "No disponible"}
                          </p>
                        </div>
                        <Link
                          href={`/propiedades/${propiedad.id}`}
                          className="mt-6 inline-flex text-sm font-medium !text-blue-600 no-underline hover:!text-blue-700"
                        >
                          Ver propiedad →
                        </Link>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>

            {/* Vehículos y mascotas */}
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <section className="rounded-2xl border border-slate-200 bg-white">
                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <Car size={20} />
                    </div>
                    <div>
                      <h2 className="font-semibold text-slate-900">
                        Vehículos
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        {vehiculos.length} {vehiculos.length === 1 ? "vehículo registrado" : "vehículos registrados"}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => abrirModal("vehiculo")}
                    className="text-sm font-medium text-blue-600 hover:text-blue-700"
                  >
                    + Agregar
                  </button>
                </div>
                <div className="divide-y divide-slate-100 px-6">
                  {vehiculos.length === 0 ? (
                    <p className="py-5 text-sm text-slate-500">
                      No hay vehículos registrados.
                    </p>
                  ) : (
                    vehiculos.map((vehiculo) => (
                      <Vehicle
                        key={vehiculo.id_vehiculo}
                        name={[vehiculo.marca, vehiculo.modelo].filter(Boolean).join(" ") || "Vehículo"}
                        details={`${vehiculo.placa} · ${vehiculo.color || "Color no registrado"}`}
                      />
                    ))
                  )}
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white">
                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <Cat size={20} />
                    </div>
                    <div>
                      <h2 className="font-semibold text-slate-900">
                        Mascotas
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        {mascotas.length} {mascotas.length === 1 ? "mascota registrada" : "mascotas registradas"}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => abrirModal("mascota")}
                    className="text-sm font-medium text-blue-600 hover:text-blue-700"
                  >
                    + Agregar
                  </button>
                </div>
                <div className="px-6">
                  {mascotas.length === 0 ? (
                    <p className="py-5 text-sm text-slate-500">
                      No hay mascotas registradas.
                    </p>
                  ) : (
                    mascotas.map((mascota) => (
                      <Pet
                        key={mascota.id_mascota}
                        name={mascota.nombre}
                        details={`${mascota.especie} · ${mascota.raza || "Raza no registrada"}`}
                      />
                    ))
                  )}
                </div>
              </section>
            </div>
          </>
        )}
      </div>

      {/* Formulario de vehículo */}
      {modal === "vehiculo" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Registrar vehículo
              </h2>
              <button
                type="button"
                disabled={guardando}
                onClick={() => setModal(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={guardarVehiculo} className="space-y-4">
              <ModalField label="Placa" required value={nuevoVehiculo.placa} onChange={(valor) => setNuevoVehiculo({ ...nuevoVehiculo, placa: valor })} placeholder="P-123ABC" />
              <ModalField label="Marca" value={nuevoVehiculo.marca} onChange={(valor) => setNuevoVehiculo({ ...nuevoVehiculo, marca: valor })} placeholder="Toyota" />
              <ModalField label="Modelo" value={nuevoVehiculo.modelo} onChange={(valor) => setNuevoVehiculo({ ...nuevoVehiculo, modelo: valor })} placeholder="Corolla" />
              <ModalField label="Color" value={nuevoVehiculo.color} onChange={(valor) => setNuevoVehiculo({ ...nuevoVehiculo, color: valor })} placeholder="Gris" />
              <ModalField label="Tipo de vehículo" value={nuevoVehiculo.tipo_vehiculo} onChange={(valor) => setNuevoVehiculo({ ...nuevoVehiculo, tipo_vehiculo: valor })} placeholder="Automóvil" />
              {errorModal && <p className="text-sm text-red-600">{errorModal}</p>}
              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  disabled={guardando}
                  onClick={() => setModal(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-600"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardando}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  <Save size={17} />
                  {guardando ? "Guardando..." : "Guardar vehículo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Formulario de mascota */}
      {modal === "mascota" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Registrar mascota
              </h2>
              <button
                type="button"
                disabled={guardando}
                onClick={() => setModal(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={guardarMascota} className="space-y-4">
              <ModalField label="Nombre" required value={nuevaMascota.nombre} onChange={(valor) => setNuevaMascota({ ...nuevaMascota, nombre: valor })} placeholder="Max" />
              <ModalField label="Especie" required value={nuevaMascota.especie} onChange={(valor) => setNuevaMascota({ ...nuevaMascota, especie: valor })} placeholder="Perro" />
              <ModalField label="Raza" value={nuevaMascota.raza} onChange={(valor) => setNuevaMascota({ ...nuevaMascota, raza: valor })} placeholder="Labrador" />
              <ModalField label="Color" value={nuevaMascota.color} onChange={(valor) => setNuevaMascota({ ...nuevaMascota, color: valor })} placeholder="Café" />
              {errorModal && <p className="text-sm text-red-600">{errorModal}</p>}
              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  disabled={guardando}
                  onClick={() => setModal(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-600"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardando}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  <Save size={17} />
                  {guardando ? "Guardando..." : "Guardar mascota"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

function ModalField({
  label,
  value,
  onChange,
  placeholder,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (valor: string) => void;
  placeholder: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3">
      <div className="mt-0.5 text-slate-400">{icon}</div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          {label}
        </p>
        <p className="mt-1 text-sm font-medium text-slate-800">
          {value}
        </p>
      </div>
    </div>
  );
}

function Vehicle({
  name,
  details,
}: {
  name: string;
  details: string;
}) {
  return (
    <div className="flex items-center gap-3 py-4">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
        <Car size={17} />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-900">{name}</p>
        <p className="mt-1 text-xs text-slate-500">{details}</p>
      </div>
    </div>
  );
}

function Pet({
  name,
  details,
}: {
  name: string;
  details: string;
}) {
  return (
    <div className="flex items-center gap-3 py-4">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
        <Cat size={17} />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-900">{name}</p>
        <p className="mt-1 text-xs text-slate-500">{details}</p>
      </div>
    </div>
  );
}
