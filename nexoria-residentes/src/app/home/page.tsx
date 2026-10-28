
"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { House, QrCode, CalendarDays, Wallet, UserRound, Building2, Mail, Phone, LogOut, ChevronRight, ShieldCheck, RefreshCw, LoaderCircle } from "lucide-react";
const API_URL = process.env.NEXT_PUBLIC_API_URL;
type Usuario = {
  id_usuario: number;
  id_condominio: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string | null;
  rol_usuario: string;
  numero_identificador: string | null;
};
type RespuestaSesion = {
  autenticado?: boolean;
  usuario?: Usuario;
  error?: string;
};
const servicios = [
  { titulo: "Visitantes QR", descripcion: "Autorizá el ingreso de tus visitas", icono: QrCode, fondo: "bg-blue-50", color: "text-blue-700", ruta: "/visitas" },
  { titulo: "Reservaciones", descripcion: "Reservá las amenidades disponibles", icono: CalendarDays, fondo: "bg-violet-50", color: "text-violet-700", ruta: "/reservas" },
  { titulo: "Mis pagos", descripcion: "Consultá tu estado de cuenta", icono: Wallet, fondo: "bg-emerald-50", color: "text-emerald-700", ruta: null },
  { titulo: "Mi perfil", descripcion: "Consultá tus datos personales", icono: UserRound, fondo: "bg-orange-50", color: "text-orange-700", ruta: null }
];
const navegacion = [
  { titulo: "Inicio", icono: House, ruta: "/home" },
  { titulo: "Visitas", icono: QrCode, ruta: "/visitas" },
  { titulo: "Reservas", icono: CalendarDays, ruta: "/reservas" },
  { titulo: "Perfil", icono: UserRound, ruta: null }
];
export default function HomePage() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [cerrando, setCerrando] = useState(false);
  const cargarSesion = useCallback(async () => {
    setCargando(true);
    setError("");
    try {
      if (!API_URL) throw new Error("Falta NEXT_PUBLIC_API_URL");
      const response = await fetch(`${API_URL}/api/auth/me`, {
        method: "GET",
        credentials: "include",
        cache: "no-store"
      });
      if (response.status === 401 || response.status === 403) {
        router.replace("/login");
        return;
      }
      if (!response.ok) throw new Error("Error al consultar la sesión");
      const data: RespuestaSesion = await response.json();
      if (!data.autenticado || !data.usuario) {
        router.replace("/login");
        return;
      }
      if (data.usuario.rol_usuario !== "RESIDENTE") {
        setUsuario(null);
        setError("Esta aplicación es exclusiva para residentes.");
        return;
      }
      setUsuario(data.usuario);
    } catch (err) {
      console.error("Error al consultar sesión:", err);
      setError("No fue posible verificar tu sesión. Comprueba tu conexión e inténtalo nuevamente.");
    } finally {
      setCargando(false);
    }
  }, [router]);
  useEffect(() => {
    void cargarSesion();
  }, [cargarSesion]);
  const cerrarSesion = async () => {
    if (!API_URL || cerrando) return;
    setCerrando(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include"
      });
      if (!response.ok) throw new Error("No se pudo cerrar sesión");
      setUsuario(null);
      router.replace("/login");
    } catch (err) {
      console.error("Error al cerrar sesión:", err);
      setError("No fue posible cerrar sesión. Inténtalo nuevamente.");
    } finally {
      setCerrando(false);
    }
  };
  if (cargando) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-slate-50 px-6">
        <LoaderCircle className="h-10 w-10 animate-spin text-blue-900" />
        <p className="text-sm font-medium text-slate-500">Cargando NEXORIA...</p>
      </main>
    );
  }
  if (error || !usuario) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-slate-50 px-5">
        <section className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-sm">
          <ShieldCheck className="mx-auto mb-4 h-11 w-11 text-blue-900" />
          <h1 className="text-xl font-bold text-slate-900">No se pudo abrir el inicio</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">{error || "No hay información disponible."}</p>
          <button onClick={() => void cargarSesion()} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-950 px-4 py-3 font-semibold text-white">
            <RefreshCw size={17} /> Reintentar
          </button>
          <button onClick={() => router.replace("/login")} className="mt-4 text-sm font-semibold text-blue-800">Volver al login</button>
        </section>
      </main>
    );
  }
  return (
    <main className="min-h-dvh overflow-x-hidden bg-slate-50 pb-[calc(6rem+env(safe-area-inset-bottom))]">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Image src="/images/nexoria-logo.png" alt="NEXORIA" width={48} height={48} priority className="h-11 w-11 shrink-0 object-contain" />
            <div className="min-w-0">
              <h1 className="text-lg font-extrabold tracking-wide text-slate-900">NEXORIA</h1>
              <p className="text-xs text-slate-500">Portal de residentes</p>
            </div>
          </div>
          <button onClick={cerrarSesion} disabled={cerrando} className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50" aria-label="Cerrar sesión">
            <LogOut size={17} />
            <span className="hidden sm:inline">{cerrando ? "Cerrando..." : "Salir"}</span>
          </button>
        </div>
      </header>
      <div className="mx-auto w-full max-w-5xl space-y-7 px-4 py-5 sm:px-6 sm:py-8">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-blue-700 p-6 text-white shadow-lg sm:p-9">
          <div className="absolute -right-12 -top-14 h-44 w-44 rounded-full border-[28px] border-white/5" aria-hidden="true" />
          <div className="absolute -bottom-20 right-10 h-48 w-48 rounded-full bg-white/5" aria-hidden="true" />
          <div className="relative z-10">
            <p className="text-sm font-medium text-blue-200">Bienvenido a tu comunidad</p>
            <h2 className="mt-2 break-words text-2xl font-extrabold tracking-tight sm:text-4xl">¡Hola, {usuario.nombre}!</h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-blue-100 sm:text-base">Tu hogar, tus servicios y tu comunidad, todo en un solo lugar.</p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-2 text-xs font-medium text-white">
              <ShieldCheck size={15} /> Sesión de residente activa
            </div>
          </div>
        </section>
        <section aria-labelledby="titulo-propiedad">
          <div className="mb-3 flex items-center gap-2">
            <Building2 size={20} className="text-blue-900" />
            <h2 id="titulo-propiedad" className="text-lg font-bold text-slate-900">Mi propiedad</h2>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Apartamento / propiedad</p>
            <p className="mt-2 break-words text-2xl font-extrabold text-slate-900 sm:text-3xl">{usuario.numero_identificador || "Sin propiedad asignada"}</p>
            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="text-xs text-slate-500">Identificador del condominio</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">{usuario.id_condominio}</p>
            </div>
          </div>
        </section>
        <section aria-labelledby="titulo-servicios">
          <div className="mb-4">
            <h2 id="titulo-servicios" className="text-lg font-bold text-slate-900">Mis servicios</h2>
            <p className="mt-1 text-sm text-slate-500">Gestioná tus servicios residenciales desde aquí.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {servicios.map((servicio) => {
              const Icono = servicio.icono;
              const contenido = (
                <>
                  <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${servicio.fondo} ${servicio.color}`}>
                    <Icono size={24} strokeWidth={1.9} />
                  </div>
                  <h3 className="text-sm font-bold leading-5 text-slate-900 sm:text-base">{servicio.titulo}</h3>
                  <p className="mt-2 flex-1 text-xs leading-5 text-slate-500">{servicio.descripcion}</p>
                  <div className={`mt-4 flex items-center gap-1 border-t border-slate-100 pt-3 text-xs font-semibold ${servicio.ruta ? "text-blue-700" : "text-slate-400"}`}>
                    {servicio.ruta ? "Ingresar" : "Próximamente"} <ChevronRight size={14} />
                  </div>
                </>
              );
              return servicio.ruta ? (
                <button key={servicio.titulo} type="button" onClick={() => router.push(servicio.ruta)} className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-blue-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 sm:p-5">
                  {contenido}
                </button>
              ) : (
                <article key={servicio.titulo} className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                  {contenido}
                </article>
              );
            })}
          </div>
        </section>
        <section aria-labelledby="titulo-informacion">
          <div className="mb-3 flex items-center gap-2">
            <UserRound size={20} className="text-blue-900" />
            <h2 id="titulo-informacion" className="text-lg font-bold text-slate-900">Mi información</h2>
          </div>
          <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white px-5 shadow-sm sm:px-6">
            <div className="flex items-start gap-4 py-4">
              <UserRound size={19} className="mt-1 shrink-0 text-slate-400" />
              <div className="min-w-0">
                <p className="text-xs text-slate-500">Nombre completo</p>
                <p className="mt-1 break-words text-sm font-semibold text-slate-800">{usuario.nombre} {usuario.apellido}</p>
              </div>
            </div>
            <div className="flex items-start gap-4 py-4">
              <Mail size={19} className="mt-1 shrink-0 text-slate-400" />
              <div className="min-w-0">
                <p className="text-xs text-slate-500">Correo electrónico</p>
                <p className="mt-1 break-all text-sm font-semibold text-slate-800">{usuario.correo || "No registrado"}</p>
              </div>
            </div>
            <div className="flex items-start gap-4 py-4">
              <Phone size={19} className="mt-1 shrink-0 text-slate-400" />
              <div className="min-w-0">
                <p className="text-xs text-slate-500">Teléfono</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">{usuario.telefono || "No registrado"}</p>
              </div>
            </div>
          </div>
        </section>
      </div>
      <nav aria-label="Navegación principal" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(15,23,42,0.05)] backdrop-blur-md">
        <div className="mx-auto grid w-full max-w-xl grid-cols-4 px-2 py-2">
          {navegacion.map((item) => {
            const Icono = item.icono;
            const activo = item.ruta === "/home";
            const contenido = (
              <>
                <Icono size={22} strokeWidth={activo ? 2.4 : 1.8} />
                <span>{item.titulo}</span>
              </>
            );
            return item.ruta && !activo ? (
              <button key={item.titulo} type="button" onClick={() => router.push(item.ruta)} className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-1 text-xs font-medium text-slate-500 transition hover:bg-slate-50 hover:text-blue-900">
                {contenido}
              </button>
            ) : (
              <div key={item.titulo} aria-current={activo ? "page" : undefined} className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-1 text-xs font-medium ${activo ? "bg-blue-50 text-blue-900" : "text-slate-400"}`}>
                {contenido}
              </div>
            );
          })}
        </div>
      </nav>
    </main>
  );
}
