
"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, UserRound, Building2, Mail, Phone, LockKeyhole, Save, Eye, EyeOff, ShieldCheck, CheckCircle2, AlertCircle, LoaderCircle, RefreshCw, House, QrCode, CalendarDays } from "lucide-react";
const API_URL = process.env.NEXT_PUBLIC_API_URL;
type Usuario = {
  id_usuario: number;
  id_condominio: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string | null;
  rol_usuario: string;
  tipo_residente: string | null;
};
type Propiedad = {
  id_apartamento: number;
  numero_identificador: string;
  torre_bloque: string | null;
  tipo_propiedad: string | null;
};
type PerfilResponse = {
  usuario: Usuario;
  propiedades: Propiedad[];
};
type Formulario = {
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
};
type SesionResponse = {
  autenticado?: boolean;
  usuario?: { rol_usuario: string };
};
const formularioVacio: Formulario = {
  nombre: "",
  apellido: "",
  correo: "",
  telefono: ""
};
export default function PerfilPage() {
  const router = useRouter();
  const [verificando, setVerificando] = useState(true);
  const [autorizado, setAutorizado] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [perfil, setPerfil] = useState<PerfilResponse | null>(null);
  const [formulario, setFormulario] = useState<Formulario>(formularioVacio);
  const [editando, setEditando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [passwordActual, setPasswordActual] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [passwordConfirmacion, setPasswordConfirmacion] = useState("");
  const [mostrarActual, setMostrarActual] = useState(false);
  const [mostrarNueva, setMostrarNueva] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [guardandoPassword, setGuardandoPassword] = useState(false);
  const [errorPassword, setErrorPassword] = useState("");
  const [mensajePassword, setMensajePassword] = useState("");
  const cargarPerfil = useCallback(async () => {
    setCargando(true);
    setError("");
    try {
      if (!API_URL) throw new Error("Falta configurar NEXT_PUBLIC_API_URL");
      const response = await fetch(`${API_URL}/api/residente/perfil`, {
        credentials: "include",
        cache: "no-store"
      });
      if (response.status === 401 || response.status === 403) {
        router.replace("/login");
        return;
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo consultar el perfil");
      if (!data.usuario || !Array.isArray(data.propiedades)) {
        throw new Error("El servidor devolvió datos de perfil inesperados");
      }
      if (data.usuario.rol_usuario !== "RESIDENTE") {
        router.replace("/login");
        return;
      }
      setPerfil(data as PerfilResponse);
      setFormulario({
        nombre: data.usuario.nombre || "",
        apellido: data.usuario.apellido || "",
        correo: data.usuario.correo || "",
        telefono: data.usuario.telefono || ""
      });
      setEditando(false);
    } catch (err) {
      console.error("Error al consultar perfil:", err);
      setError(err instanceof Error ? err.message : "No fue posible cargar el perfil");
    } finally {
      setCargando(false);
    }
  }, [router]);
  useEffect(() => {
    let activo = true;
    const verificar = async () => {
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
        if (!response.ok) throw new Error("No se pudo verificar la sesión");
        const data: SesionResponse = await response.json();
        if (!data.autenticado || data.usuario?.rol_usuario !== "RESIDENTE") {
          router.replace("/login");
          return;
        }
        if (activo) {
          setAutorizado(true);
          await cargarPerfil();
        }
      } catch (err) {
        if (activo) setError(err instanceof Error ? err.message : "No se pudo verificar la sesión");
      } finally {
        if (activo) setVerificando(false);
      }
    };
    void verificar();
    return () => {
      activo = false;
    };
  }, [router, cargarPerfil]);
  const actualizarCampo = (campo: keyof Formulario, valor: string) => {
    setFormulario(anterior => ({ ...anterior, [campo]: valor }));
  };
  const cancelarEdicion = () => {
    if (!perfil) return;
    setFormulario({
      nombre: perfil.usuario.nombre || "",
      apellido: perfil.usuario.apellido || "",
      correo: perfil.usuario.correo || "",
      telefono: perfil.usuario.telefono || ""
    });
    setEditando(false);
    setError("");
  };
  const guardarPerfil = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (guardando) return;
    setError("");
    setMensaje("");
    const datos = {
      nombre: formulario.nombre.trim(),
      apellido: formulario.apellido.trim(),
      correo: formulario.correo.trim().toLowerCase(),
      telefono: formulario.telefono.trim()
    };
    if (!datos.nombre || !datos.apellido || !datos.correo) {
      setError("Nombre, apellido y correo son obligatorios.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo)) {
      setError("Ingresá un correo electrónico válido.");
      return;
    }
    setGuardando(true);
    try {
      if (!API_URL) throw new Error("API no configurada");
      const response = await fetch(`${API_URL}/api/residente/perfil`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(datos)
      });
      if (response.status === 401 || response.status === 403) {
        router.replace("/login");
        return;
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo actualizar el perfil");
      if (perfil) {
        setPerfil({
          ...perfil,
          usuario: { ...perfil.usuario, ...data.usuario }
        });
      }
      setFormulario(datos);
      setEditando(false);
      setMensaje(data.mensaje || "Perfil actualizado correctamente.");
    } catch (err) {
      console.error("Error al actualizar perfil:", err);
      setError(err instanceof Error ? err.message : "No fue posible guardar los datos");
    } finally {
      setGuardando(false);
    }
  };
  const cambiarPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (guardandoPassword) return;
    setErrorPassword("");
    setMensajePassword("");
    if (!passwordActual || !passwordNueva || !passwordConfirmacion) {
      setErrorPassword("Completá los tres campos de contraseña.");
      return;
    }
    if (passwordNueva.length < 8 || passwordNueva.length > 72) {
      setErrorPassword("La nueva contraseña debe contener entre 8 y 72 caracteres.");
      return;
    }
    if (passwordNueva !== passwordConfirmacion) {
      setErrorPassword("La confirmación no coincide con la nueva contraseña.");
      return;
    }
    setGuardandoPassword(true);
    try {
      if (!API_URL) throw new Error("API no configurada");
      const response = await fetch(`${API_URL}/api/residente/perfil/password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          password_actual: passwordActual,
          password_nueva: passwordNueva
        })
      });
      if (response.status === 401 || response.status === 403) {
        router.replace("/login");
        return;
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo cambiar la contraseña");
      setPasswordActual("");
      setPasswordNueva("");
      setPasswordConfirmacion("");
      setMostrarActual(false);
      setMostrarNueva(false);
      setMostrarConfirmacion(false);
      setMensajePassword(data.mensaje || "Contraseña actualizada correctamente.");
    } catch (err) {
      console.error("Error al cambiar contraseña:", err);
      setErrorPassword(err instanceof Error ? err.message : "No se pudo cambiar la contraseña");
    } finally {
      setGuardandoPassword(false);
    }
  };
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
          <AlertCircle size={30} className="mx-auto mb-3 text-red-500" />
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
            <h1 className="font-bold text-slate-900">Mi perfil</h1>
            <p className="text-xs text-slate-500">NEXORIA Residentes</p>
          </div>
        </div>
      </header>
      <div className="mx-auto w-full max-w-5xl space-y-5 px-4 py-5 sm:px-6">
        <section className="rounded-3xl bg-gradient-to-br from-blue-950 to-blue-700 p-6 text-white sm:p-8">
          <UserRound className="mb-3 h-10 w-10" />
          <h2 className="text-2xl font-extrabold">Información personal</h2>
          <p className="mt-2 text-sm leading-6 text-blue-100">Consultá tus datos, actualizá tu información y administrá tu contraseña.</p>
        </section>
        {error && (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}
        {mensaje && (
          <div role="status" className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <CheckCircle2 size={19} className="shrink-0" />
            <p>{mensaje}</p>
          </div>
        )}
        {cargando ? (
          <div className="flex items-center justify-center gap-3 rounded-2xl bg-white p-8 text-sm text-slate-500">
            <LoaderCircle size={20} className="animate-spin" /> Consultando perfil...
          </div>
        ) : perfil ? (
          <>
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <UserRound size={20} className="text-blue-900" />
                  <h3 className="font-bold text-slate-900">Mis datos</h3>
                </div>
                {!editando ? (
                  <button type="button" onClick={() => { setEditando(true); setError(""); setMensaje(""); }} className="rounded-xl bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-900">
                    Editar datos
                  </button>
                ) : (
                  <button type="button" onClick={cancelarEdicion} disabled={guardando} className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50">
                    Cancelar
                  </button>
                )}
              </div>
              <form onSubmit={guardarPerfil} className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="perfil-nombre" className="mb-2 block text-sm font-medium text-slate-700">Nombre</label>
                  <input id="perfil-nombre" type="text" required maxLength={100} disabled={!editando || guardando} value={formulario.nombre} onChange={(e) => actualizarCampo("nombre", e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 disabled:bg-slate-50" />
                </div>
                <div>
                  <label htmlFor="perfil-apellido" className="mb-2 block text-sm font-medium text-slate-700">Apellido</label>
                  <input id="perfil-apellido" type="text" required maxLength={100} disabled={!editando || guardando} value={formulario.apellido} onChange={(e) => actualizarCampo("apellido", e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 disabled:bg-slate-50" />
                </div>
                <div>
                  <label htmlFor="perfil-correo" className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700"><Mail size={15} /> Correo electrónico</label>
                  <input id="perfil-correo" type="email" required maxLength={150} disabled={!editando || guardando} value={formulario.correo} onChange={(e) => actualizarCampo("correo", e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 disabled:bg-slate-50" />
                </div>
                <div>
                  <label htmlFor="perfil-telefono" className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700"><Phone size={15} /> Teléfono</label>
                  <input id="perfil-telefono" type="tel" maxLength={20} disabled={!editando || guardando} value={formulario.telefono} onChange={(e) => actualizarCampo("telefono", e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 disabled:bg-slate-50" />
                </div>
                {editando && (
                  <button type="submit" disabled={guardando} className="flex items-center justify-center gap-2 rounded-xl bg-blue-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60 sm:col-span-2">
                    {guardando ? <LoaderCircle size={18} className="animate-spin" /> : <Save size={18} />}
                    {guardando ? "Guardando cambios..." : "Guardar cambios"}
                  </button>
                )}
              </form>
            </section>
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-4 flex items-center gap-2">
                <Building2 size={20} className="text-blue-900" />
                <h3 className="font-bold text-slate-900">Información residencial</h3>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">Identificador del condominio</p>
                  <p className="mt-1 font-semibold text-slate-900">{perfil.usuario.id_condominio}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">Tipo de residente</p>
                  <p className="mt-1 font-semibold text-slate-900">{perfil.usuario.tipo_residente || "No especificado"}</p>
                </div>
              </div>
              <h4 className="mt-5 text-sm font-bold text-slate-800">Propiedades asignadas</h4>
              {perfil.propiedades.length === 0 ? (
                <p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No hay propiedades asignadas actualmente.</p>
              ) : (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {perfil.propiedades.map((propiedad) => (
                    <div key={propiedad.id_apartamento} className="rounded-xl border border-slate-200 p-4">
                      <p className="text-xs text-slate-500">Apartamento / propiedad</p>
                      <p className="mt-1 text-lg font-bold text-slate-900">{propiedad.numero_identificador}</p>
                      {propiedad.torre_bloque && <p className="mt-2 text-sm text-slate-600">Torre / bloque: {propiedad.torre_bloque}</p>}
                      {propiedad.tipo_propiedad && <p className="mt-1 text-sm text-slate-600">Tipo: {propiedad.tipo_propiedad}</p>}
                    </div>
                  ))}
                </div>
              )}
              <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-slate-500">
                <ShieldCheck size={16} className="shrink-0" />
                Los datos residenciales son administrados por el condominio y no pueden modificarse desde esta pantalla.
              </p>
            </section>
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-2 flex items-center gap-2">
                <LockKeyhole size={20} className="text-blue-900" />
                <h3 className="font-bold text-slate-900">Cambiar contraseña</h3>
              </div>
              <p className="mb-5 text-sm text-slate-500">Ingresá tu contraseña actual y elegí una nueva de entre 8 y 72 caracteres.</p>
              {errorPassword && (
                <div role="alert" className="mb-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={18} className="shrink-0" />
                  <p>{errorPassword}</p>
                </div>
              )}
              {mensajePassword && (
                <div role="status" className="mb-4 flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
                  <CheckCircle2 size={18} className="shrink-0" />
                  <p>{mensajePassword}</p>
                </div>
              )}
              <form onSubmit={cambiarPassword} className="space-y-4">
                <div>
                  <label htmlFor="password-actual" className="mb-2 block text-sm font-medium text-slate-700">Contraseña actual</label>
                  <div className="relative">
                    <input id="password-actual" type={mostrarActual ? "text" : "password"} autoComplete="current-password" required value={passwordActual} onChange={(e) => setPasswordActual(e.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-base text-slate-900" />
                    <button type="button" onClick={() => setMostrarActual(!mostrarActual)} aria-label={mostrarActual ? "Ocultar contraseña actual" : "Mostrar contraseña actual"} className="absolute inset-y-0 right-3 flex items-center text-slate-500">
                      {mostrarActual ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label htmlFor="password-nueva" className="mb-2 block text-sm font-medium text-slate-700">Nueva contraseña</label>
                  <div className="relative">
                    <input id="password-nueva" type={mostrarNueva ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={72} required value={passwordNueva} onChange={(e) => setPasswordNueva(e.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-base text-slate-900" />
                    <button type="button" onClick={() => setMostrarNueva(!mostrarNueva)} aria-label={mostrarNueva ? "Ocultar nueva contraseña" : "Mostrar nueva contraseña"} className="absolute inset-y-0 right-3 flex items-center text-slate-500">
                      {mostrarNueva ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label htmlFor="password-confirmacion" className="mb-2 block text-sm font-medium text-slate-700">Confirmar nueva contraseña</label>
                  <div className="relative">
                    <input id="password-confirmacion" type={mostrarConfirmacion ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={72} required value={passwordConfirmacion} onChange={(e) => setPasswordConfirmacion(e.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-base text-slate-900" />
                    <button type="button" onClick={() => setMostrarConfirmacion(!mostrarConfirmacion)} aria-label={mostrarConfirmacion ? "Ocultar confirmación" : "Mostrar confirmación"} className="absolute inset-y-0 right-3 flex items-center text-slate-500">
                      {mostrarConfirmacion ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={guardandoPassword} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-950 px-5 py-3.5 text-sm font-semibold text-white disabled:opacity-60">
                  {guardandoPassword ? <LoaderCircle size={18} className="animate-spin" /> : <LockKeyhole size={18} />}
                  {guardandoPassword ? "Actualizando contraseña..." : "Actualizar contraseña"}
                </button>
              </form>
            </section>
          </>
        ) : (
          <button type="button" onClick={() => void cargarPerfil()} className="flex w-full items-center justify-center gap-2 rounded-xl bg-white p-4 text-sm font-semibold text-blue-900">
            <RefreshCw size={18} /> Reintentar consulta
          </button>
        )}
      </div>
      <nav aria-label="Navegación principal" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto grid max-w-xl grid-cols-4 px-2 py-2">
          <button type="button" onClick={() => router.push("/home")} className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-slate-500"><House size={22} /> Inicio</button>
          <button type="button" onClick={() => router.push("/visitas")} className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-slate-500"><QrCode size={22} /> Visitas</button>
          <button type="button" onClick={() => router.push("/reservas")} className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-slate-500"><CalendarDays size={22} /> Reservas</button>
          <div aria-current="page" className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl bg-blue-50 text-xs font-semibold text-blue-900"><UserRound size={22} /> Perfil</div>
        </div>
      </nav>
    </main>
  );
}
