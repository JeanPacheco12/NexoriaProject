
"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  CircleDollarSign,
  LogOut,
  Settings,
  UserRound,
  Wrench,
} from "lucide-react";
const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"
).replace(/\/$/, "");
type AdminProfile = {
  nombre: string;
  apellido: string;
  correo: string;
};
type ResidentialInfo = {
  nombre_condominio: string;
};
type Notification = {
  id_notificacion: number;
  tipo: string;
  titulo: string;
  descripcion: string;
  leida: boolean;
  fecha_creacion: string;
};
function formatearFechaNotificacion(fecha: string) {
  const valor = new Date(fecha);
  if (Number.isNaN(valor.getTime())) {
    return "";
  }
  return valor.toLocaleString("es-GT", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Guatemala",
  });
}
export default function AdminHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [residentialName, setResidentialName] = useState("");
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [notificationsError, setNotificationsError] = useState("");
  const [processingNotification, setProcessingNotification] =
    useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const notificationRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  // Consultar administrador y residencial.
  const cargarDatos = useCallback(async (signal?: AbortSignal) => {
    try {
      const [profileResponse, configResponse] = await Promise.all([
        fetch(`${API_URL}/api/perfil`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          signal,
        }),
        fetch(`${API_URL}/api/configuracion`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          signal,
        }),
      ]);
      if (profileResponse.ok) {
        const profile: AdminProfile = await profileResponse.json();
        if (!signal?.aborted) {
          setAdmin({
            nombre: profile.nombre ?? "",
            apellido: profile.apellido ?? "",
            correo: profile.correo ?? "",
          });
        }
      } else if (!signal?.aborted) {
        setAdmin(null);
      }
      if (configResponse.ok) {
        const config: ResidentialInfo = await configResponse.json();
        if (!signal?.aborted) {
          setResidentialName(config.nombre_condominio ?? "");
        }
      } else if (!signal?.aborted) {
        setResidentialName("");
      }
    } catch (error) {
      if (signal?.aborted) return;
      console.error("Error al consultar datos del encabezado:", error);
    }
  }, []);
  // Consultar notificaciones reales.
  const cargarNotificaciones = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setNotificationsLoading(true);
        setNotificationsError("");
        const response = await fetch(
          `${API_URL}/api/notificaciones`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
            signal,
          }
        );
        const data = await response.json();
        if (!response.ok) {
          throw new Error(
            data.error || "No se pudieron consultar las notificaciones."
          );
        }
        if (!Array.isArray(data)) {
          throw new Error("Respuesta de notificaciones inválida.");
        }
        if (!signal?.aborted) {
          setNotifications(data as Notification[]);
        }
      } catch (error) {
        if (signal?.aborted) return;
        setNotificationsError(
          error instanceof Error
            ? error.message
            : "Error al consultar notificaciones."
        );
      } finally {
        if (!signal?.aborted) {
          setNotificationsLoading(false);
        }
      }
    },
    []
  );
  // Cargar información al navegar.
  useEffect(() => {
    const controller = new AbortController();
    cargarDatos(controller.signal);
    return () => controller.abort();
  }, [pathname, cargarDatos]);
  // Cargar notificaciones al montar el encabezado.
  useEffect(() => {
    const controller = new AbortController();
    cargarNotificaciones(controller.signal);
    return () => controller.abort();
  }, [cargarNotificaciones]);
  // Actualizar perfil y residencial al recuperar el foco.
  useEffect(() => {
    function handleFocus() {
      cargarDatos();
    }
    window.addEventListener("focus", handleFocus);
    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [cargarDatos]);
  // Cerrar menús al hacer clic fuera.
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        notificationRef.current &&
        !notificationRef.current.contains(target)
      ) {
        setNotificationsOpen(false);
      }
      if (
        profileRef.current &&
        !profileRef.current.contains(target)
      ) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  const adminName = admin
    ? `${admin.nombre} ${admin.apellido}`.trim()
    : "Administrador";
  const adminEmail = admin?.correo || "";
  const initials = admin
    ? (
        `${admin.nombre.trim().charAt(0)}${admin.apellido
          .trim()
          .charAt(0)}`.toUpperCase() || "--"
      )
    : "--";
  const unreadCount = notifications.filter(
    (notification) => !notification.leida
  ).length;
  // Marcar una notificación como leída.
  async function markAsRead(id: number) {
    if (processingNotification) return;
    const notification = notifications.find(
      (item) => item.id_notificacion === id
    );
    if (!notification || notification.leida) return;
    try {
      setProcessingNotification(true);
      setNotificationsError("");
      const response = await fetch(
        `${API_URL}/api/notificaciones/${id}/leida`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data.error || "No se pudo marcar la notificación como leída."
        );
      }
      setNotifications((current) =>
        current.map((item) =>
          item.id_notificacion === id
            ? { ...item, leida: true }
            : item
        )
      );
    } catch (error) {
      setNotificationsError(
        error instanceof Error
          ? error.message
          : "Error al actualizar la notificación."
      );
    } finally {
      setProcessingNotification(false);
    }
  }
  // Marcar todas las notificaciones como leídas.
  async function markAllAsRead() {
    if (processingNotification || unreadCount === 0) return;
    try {
      setProcessingNotification(true);
      setNotificationsError("");
      const response = await fetch(
        `${API_URL}/api/notificaciones/leer-todas`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data.error || "No se pudieron actualizar las notificaciones."
        );
      }
      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          leida: true,
        }))
      );
    } catch (error) {
      setNotificationsError(
        error instanceof Error
          ? error.message
          : "Error al actualizar las notificaciones."
      );
    } finally {
      setProcessingNotification(false);
    }
  }
  function handleNotificationsToggle() {
    const abrir = !notificationsOpen;
    setNotificationsOpen(abrir);
    setProfileOpen(false);
    if (abrir) {
      cargarNotificaciones();
    }
  }
  function handleProfileToggle() {
    if (!profileOpen) {
      cargarDatos();
    }
    setProfileOpen((current) => !current);
    setNotificationsOpen(false);
  }
  // Cerrar sesión en el backend.
  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutError("");
    try {
      const response = await fetch(`${API_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("No se pudo cerrar la sesión. Intenta nuevamente.");
      }
      setProfileOpen(false);
      router.replace("/login");
      router.refresh();
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "Error al cerrar sesión."
      );
    } finally {
      setLoggingOut(false);
    }
  }
  return (
    <header className="relative z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">
      <div>
        <p className="text-sm text-slate-500">
          Panel administrativo
        </p>
        <h1 className="text-xl font-semibold text-slate-900">
          {residentialName || "NEXORIA"}
        </h1>
      </div>
      <div className="flex items-center gap-4">
        {/* Notificaciones */}
        <div ref={notificationRef} className="relative">
          <button
            type="button"
            aria-label="Notificaciones"
            aria-expanded={notificationsOpen}
            onClick={handleNotificationsToggle}
            className="relative rounded-xl p-2 text-slate-600 transition hover:bg-slate-100"
          >
            <Bell size={21} />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-semibold leading-none text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>
          {notificationsOpen && (
            <div className="absolute right-0 top-12 z-50 w-[380px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
              {/* Encabezado */}
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h2 className="font-semibold text-slate-900">
                    Notificaciones
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {unreadCount > 0
                      ? `${unreadCount} sin leer`
                      : "No tienes notificaciones pendientes"}
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    disabled={processingNotification}
                    onClick={markAllAsRead}
                    className="text-xs font-medium text-blue-600 transition hover:text-blue-700 disabled:opacity-50"
                  >
                    Marcar todas como leídas
                  </button>
                )}
              </div>
              {notificationsError && (
                <div
                  role="alert"
                  className="mx-4 mt-3 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-600"
                >
                  {notificationsError}
                </div>
              )}
              {/* Lista */}
              <div className="max-h-[420px] overflow-y-auto">
                {notificationsLoading ? (
                  <div className="px-6 py-10 text-center">
                    <p className="text-sm text-slate-500">
                      Cargando notificaciones...
                    </p>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="px-6 py-10 text-center">
                    <Bell
                      size={30}
                      className="mx-auto mb-3 text-slate-300"
                    />
                    <p className="text-sm font-medium text-slate-700">
                      Sin notificaciones
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Los nuevos avisos aparecerán aquí.
                    </p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <button
                      key={notification.id_notificacion}
                      type="button"
                      disabled={
                        processingNotification || notification.leida
                      }
                      onClick={() =>
                        markAsRead(notification.id_notificacion)
                      }
                      className={`flex w-full gap-3 border-b border-slate-100 px-5 py-4 text-left transition last:border-b-0 hover:bg-slate-50 disabled:cursor-default ${
                        !notification.leida
                          ? "bg-blue-50/40"
                          : "bg-white"
                      }`}
                    >
                      <NotificationIcon
                        type={notification.tipo}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <p
                            className={`text-sm ${
                              notification.leida
                                ? "font-medium text-slate-700"
                                : "font-semibold text-slate-900"
                            }`}
                          >
                            {notification.titulo}
                          </p>
                          {!notification.leida && (
                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                          )}
                        </div>
                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          {notification.descripcion}
                        </p>
                        <p className="mt-2 text-xs text-slate-400">
                          {formatearFechaNotificacion(
                            notification.fecha_creacion
                          )}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
              {/* Pie */}
              <div className="border-t border-slate-100 bg-slate-50 px-5 py-3">
                <p className="text-center text-xs text-slate-500">
                  Las notificaciones recientes aparecerán aquí
                </p>
              </div>
            </div>
          )}
        </div>
        <div className="h-8 w-px bg-slate-200" />
        {/* Administrador */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            aria-expanded={profileOpen}
            onClick={handleProfileToggle}
            className="flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-slate-100"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
              {initials}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-sm font-medium text-slate-900">
                {adminName}
              </p>
              <p className="text-xs text-slate-500">
                {adminEmail}
              </p>
            </div>
            <ChevronDown
              size={18}
              className={`text-slate-500 transition-transform ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>
          {profileOpen && (
            <div className="absolute right-0 top-14 z-50 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
              {/* Información del administrador */}
              <div className="border-b border-slate-100 px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {adminName}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {adminEmail}
                    </p>
                  </div>
                </div>
              </div>
              {/* Opciones */}
              <div className="p-2">
                <Link
                  href="/perfil"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <UserRound
                    size={18}
                    className="text-slate-500"
                  />
                  Mi perfil
                </Link>
                <Link
                  href="/configuracion"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <Settings
                    size={18}
                    className="text-slate-500"
                  />
                  Configuración
                </Link>
              </div>
              {/* Cerrar sesión */}
              <div className="border-t border-slate-100 p-2">
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={18} />
                  {loggingOut ? "Cerrando sesión..." : "Cerrar sesión"}
                </button>
                {logoutError && (
                  <p role="alert" className="px-3 pb-2 text-xs text-red-600">
                    {logoutError}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
function NotificationIcon({ type }: { type: string }) {
  switch (type) {
    case "PAGO":
      return (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <CircleDollarSign size={18} />
        </div>
      );
    case "RESERVACION":
      return (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <CalendarDays size={18} />
        </div>
      );
    case "INCIDENCIA":
      return (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <Wrench size={18} />
        </div>
      );
    default:
      return (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          <Check size={18} />
        </div>
      );
  }
}
