
"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, Wallet, ReceiptText, CreditCard, Building2, CalendarDays, CheckCircle2, AlertCircle, LoaderCircle, RefreshCw, House, QrCode, Clock3 } from "lucide-react";
const API_URL = process.env.NEXT_PUBLIC_API_URL;
type Propiedad = {
  id_apartamento: number;
  numero_identificador: string;
  torre_bloque: string | null;
};
type Cargo = {
  id_transaccion: number;
  id_apartamento: number | null;
  id_reserva: number | null;
  concepto: string;
  tipo_cargo: string | null;
  fecha_emision: string | null;
  fecha_vencimiento: string | null;
  estado_pago: string | null;
  monto: number;
  pagado: number;
  saldo: number;
  propiedad: string | null;
};
type Pago = {
  id_pago: number;
  id_transaccion: number;
  monto: number;
  fecha_pago: string;
  metodo_pago: string;
  referencia: string | null;
};
type EstadoCuenta = {
  propiedades: Propiedad[];
  cargos: Cargo[];
  pagos: Pago[];
  saldo_total: number;
};
type RespuestaSesion = {
  autenticado?: boolean;
  usuario?: { rol_usuario: string };
};
const dinero = (valor: number) => {
  return new Intl.NumberFormat("es-GT", {
    style: "currency",
    currency: "GTQ",
    minimumFractionDigits: 2
  }).format(valor);
};
const fecha = (valor: string | null) => {
  if (!valor) return "No registrada";
  const dia = valor.slice(0, 10);
  const partes = dia.split("-").map(Number);
  if (partes.length !== 3 || partes.some((parte) => !Number.isFinite(parte))) return valor;
  return new Intl.DateTimeFormat("es-GT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC"
  }).format(new Date(Date.UTC(partes[0], partes[1] - 1, partes[2])));
};
const estadoCargo = (cargo: Cargo) => {
  if (cargo.saldo <= 0) return { texto: "Pagado", estilo: "bg-emerald-50 text-emerald-700" };
  if (cargo.pagado > 0) return { texto: "Pago parcial", estilo: "bg-blue-50 text-blue-700" };
  if (cargo.fecha_vencimiento && cargo.fecha_vencimiento.slice(0, 10) < new Date().toLocaleDateString("en-CA")) {
    return { texto: "Vencido", estilo: "bg-red-50 text-red-700" };
  }
  return { texto: "Pendiente", estilo: "bg-amber-50 text-amber-700" };
};
export default function PagosPage() {
  const router = useRouter();
  const [verificando, setVerificando] = useState(true);
  const [autorizado, setAutorizado] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [datos, setDatos] = useState<EstadoCuenta | null>(null);
  const [error, setError] = useState("");
  const [seccion, setSeccion] = useState<"cargos" | "pagos">("cargos");
  const cargarEstadoCuenta = useCallback(async () => {
    setCargando(true);
    setError("");
    try {
      if (!API_URL) throw new Error("Falta configurar NEXT_PUBLIC_API_URL");
      const response = await fetch(`${API_URL}/api/residente/estado-cuenta`, {
        credentials: "include",
        cache: "no-store"
      });
      if (response.status === 401 || response.status === 403) {
        router.replace("/login");
        return;
      }
      const resultado = await response.json();
      if (!response.ok) throw new Error(resultado.error || "No se pudo consultar el estado de cuenta");
      if (!Array.isArray(resultado.propiedades) || !Array.isArray(resultado.cargos) || !Array.isArray(resultado.pagos) || typeof resultado.saldo_total !== "number") {
        throw new Error("El servidor devolvió información financiera inesperada");
      }
      setDatos(resultado as EstadoCuenta);
    } catch (err) {
      console.error("Error al consultar estado de cuenta:", err);
      setError(err instanceof Error ? err.message : "No se pudo cargar la información financiera");
    } finally {
      setCargando(false);
    }
  }, [router]);
  useEffect(() => {
    let activo = true;
    const iniciar = async () => {
      try {
        if (!API_URL) throw new Error("Falta configurar NEXT_PUBLIC_API_URL");
        const response = await fetch(`${API_URL}/api/auth/me`, {
          credentials: "include",
          cache: "no-store"
        });
        if (response.status === 401 || response.status === 403) {
          router.replace("/login");
          return;
        }
        if (!response.ok) throw new Error("No fue posible verificar la sesión");
        const sesion: RespuestaSesion = await response.json();
        if (!sesion.autenticado || sesion.usuario?.rol_usuario !== "RESIDENTE") {
          router.replace("/login");
          return;
        }
        if (activo) {
          setAutorizado(true);
          await cargarEstadoCuenta();
        }
      } catch (err) {
        if (activo) setError(err instanceof Error ? err.message : "No fue posible verificar la sesión");
      } finally {
        if (activo) setVerificando(false);
      }
    };
    void iniciar();
    return () => { activo = false; };
  }, [router, cargarEstadoCuenta]);
  if (verificando) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-slate-50">
        <LoaderCircle size={34} className="animate-spin text-blue-900" />
        <p className="text-sm text-slate-500">Verificando sesión...</p>
      </main>
    );
  }
  if (!autorizado) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-slate-50 px-5">
        <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-sm">
          <AlertCircle className="mx-auto mb-3 text-red-500" size={30} />
          <p className="text-sm text-slate-700">{error || "No tenés acceso a esta sección."}</p>
          <button onClick={() => router.replace("/login")} className="mt-5 rounded-xl bg-blue-950 px-6 py-3 text-sm font-semibold text-white">Volver al login</button>
        </div>
      </main>
    );
  }
  return (
    <main className="min-h-dvh bg-slate-50 pb-[calc(6rem+env(safe-area-inset-bottom))]">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
          <button type="button" onClick={() => router.push("/home")} aria-label="Volver al inicio" className="rounded-xl p-2 text-slate-700 hover:bg-slate-100">
            <ArrowLeft size={21} />
          </button>
          <Image src="/images/nexoria-logo.png" alt="NEXORIA" width={42} height={42} className="h-10 w-10 object-contain" />
          <div>
            <h1 className="font-bold text-slate-900">Mi estado de cuenta</h1>
            <p className="text-xs text-slate-500">NEXORIA Residentes</p>
          </div>
        </div>
      </header>
      <div className="mx-auto w-full max-w-5xl space-y-5 px-4 py-5 sm:px-6">
        <section className="rounded-3xl bg-gradient-to-br from-blue-950 to-blue-700 p-6 text-white sm:p-8">
          <Wallet className="mb-4 h-10 w-10" />
          <p className="text-sm text-blue-100">Saldo pendiente total</p>
          <h2 className="mt-2 break-words text-3xl font-extrabold sm:text-4xl">
            {cargando || !datos ? "—" : dinero(datos.saldo_total)}
          </h2>
          <p className="mt-3 text-sm leading-6 text-blue-100">Consultá tus cargos y los pagos registrados en tu condominio.</p>
        </section>
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-bold text-slate-900">Resumen financiero</h3>
          <button type="button" onClick={() => void cargarEstadoCuenta()} disabled={cargando} aria-label="Actualizar estado de cuenta" className="rounded-xl p-2 text-blue-900 disabled:opacity-40">
            <RefreshCw size={19} className={cargando ? "animate-spin" : ""} />
          </button>
        </div>
        {error && (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}
        {cargando ? (
          <div className="flex items-center justify-center gap-3 rounded-2xl bg-white p-8 text-sm text-slate-500">
            <LoaderCircle size={20} className="animate-spin" /> Consultando estado de cuenta...
          </div>
        ) : datos ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-800"><ReceiptText size={20} /></div>
                <p className="text-xs text-slate-500">Cargos registrados</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">{datos.cargos.length}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800"><CreditCard size={20} /></div>
                <p className="text-xs text-slate-500">Pagos registrados</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">{datos.pagos.length}</p>
              </div>
            </div>
            <section>
              <div className="mb-3 flex items-center gap-2">
                <Building2 size={20} className="text-blue-900" />
                <h3 className="font-bold text-slate-900">Mis propiedades</h3>
              </div>
              {datos.propiedades.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">No hay propiedades actualmente asignadas a tu usuario.</div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {datos.propiedades.map((propiedad) => (
                    <div key={propiedad.id_apartamento} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Apartamento / propiedad</p>
                      <p className="mt-2 text-xl font-bold text-slate-900">{propiedad.numero_identificador}</p>
                      {propiedad.torre_bloque && <p className="mt-1 text-sm text-slate-500">Torre / bloque: {propiedad.torre_bloque}</p>}
                    </div>
                  ))}
                </div>
              )}
            </section>
            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-200/70 p-1">
              <button type="button" onClick={() => setSeccion("cargos")} className={`rounded-xl px-3 py-3 text-sm font-semibold ${seccion === "cargos" ? "bg-white text-blue-950 shadow-sm" : "text-slate-600"}`}>
                Cargos ({datos.cargos.length})
              </button>
              <button type="button" onClick={() => setSeccion("pagos")} className={`rounded-xl px-3 py-3 text-sm font-semibold ${seccion === "pagos" ? "bg-white text-blue-950 shadow-sm" : "text-slate-600"}`}>
                Pagos ({datos.pagos.length})
              </button>
            </div>
            {seccion === "cargos" ? (
              <section className="space-y-3">
                <h3 className="font-bold text-slate-900">Historial de cargos</h3>
                {datos.cargos.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">No hay cargos registrados para tus propiedades o reservaciones.</div>
                ) : datos.cargos.map((cargo) => {
                  const estado = estadoCargo(cargo);
                  return (
                    <article key={cargo.id_transaccion} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="break-words font-bold text-slate-900">{cargo.concepto}</p>
                          <p className="mt-1 text-xs text-slate-500">Cargo #{cargo.id_transaccion}</p>
                          <p className="mt-1 text-xs text-slate-500">{cargo.propiedad ? `Propiedad ${cargo.propiedad}` : cargo.id_reserva ? `Reservación #${cargo.id_reserva}` : "Cargo general"}</p>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${estado.estilo}`}>{estado.texto}</span>
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                        <div>
                          <p className="text-xs text-slate-500">Monto original</p>
                          <p className="mt-1 text-sm font-semibold text-slate-800">{dinero(cargo.monto)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Saldo pendiente</p>
                          <p className="mt-1 text-sm font-bold text-blue-950">{dinero(cargo.saldo)}</p>
                        </div>
                        <div>
                          <p className="flex items-center gap-1 text-xs text-slate-500"><CalendarDays size={13} /> Emisión</p>
                          <p className="mt-1 text-sm text-slate-700">{fecha(cargo.fecha_emision)}</p>
                        </div>
                        <div>
                          <p className="flex items-center gap-1 text-xs text-slate-500"><Clock3 size={13} /> Vencimiento</p>
                          <p className="mt-1 text-sm text-slate-700">{fecha(cargo.fecha_vencimiento)}</p>
                        </div>
                      </div>
                      {cargo.pagado > 0 && <p className="mt-3 flex items-center gap-2 text-xs text-emerald-700"><CheckCircle2 size={15} /> Abonado: {dinero(cargo.pagado)}</p>}
                    </article>
                  );
                })}
              </section>
            ) : (
              <section className="space-y-3">
                <h3 className="font-bold text-slate-900">Historial de pagos</h3>
                {datos.pagos.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Todavía no hay pagos registrados.</div>
                ) : datos.pagos.map((pago) => (
                  <article key={pago.id_pago} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold text-slate-900">Pago #{pago.id_pago}</p>
                        <p className="mt-1 text-xs text-slate-500">Correspondiente al cargo #{pago.id_transaccion}</p>
                      </div>
                      <span className="rounded-xl bg-emerald-50 p-2 text-emerald-700"><CheckCircle2 size={21} /></span>
                    </div>
                    <p className="mt-4 text-2xl font-extrabold text-emerald-700">{dinero(pago.monto)}</p>
                    <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                      <p>Fecha: {fecha(pago.fecha_pago)}</p>
                      <p>Método: {pago.metodo_pago}</p>
                      {pago.referencia && <p className="break-all">Referencia: {pago.referencia}</p>}
                    </div>
                  </article>
                ))}
              </section>
            )}
            <p className="text-center text-xs leading-5 text-slate-500">Los movimientos mostrados corresponden a la información registrada por la administración del condominio.</p>
          </>
        ) : null}
      </div>
      <nav aria-label="Navegación principal" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto grid max-w-xl grid-cols-3 px-3 py-2">
          <button type="button" onClick={() => router.push("/home")} className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-slate-500"><House size={22} /> Inicio</button>
          <button type="button" onClick={() => router.push("/visitas")} className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-slate-500"><QrCode size={22} /> Visitas</button>
          <button type="button" onClick={() => router.push("/reservas")} className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-slate-500"><CalendarDays size={22} /> Reservas</button>
        </div>
      </nav>
    </main>
  );
}
