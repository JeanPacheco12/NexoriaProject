"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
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

const initialNotifications = [
  {
    id: 1,
    title: "Nueva incidencia",
    description: "Se reportó una fuga de agua en la propiedad A-01.",
    time: "Hace 10 min",
    type: "incident",
    read: false,
  },
  {
    id: 2,
    title: "Pago registrado",
    description: "Se registró un pago de Q500.00 de la propiedad B-05.",
    time: "Hace 35 min",
    type: "payment",
    read: false,
  },
  {
    id: 3,
    title: "Nueva reservación",
    description: "Se reservó el Salón social para el 18 de septiembre.",
    time: "Hace 1 h",
    type: "reservation",
    read: false,
  },
  {
    id: 4,
    title: "Incidencia resuelta",
    description: "La incidencia de iluminación del área común fue resuelta.",
    time: "Ayer",
    type: "incident",
    read: true,
  },
];

type Notification = (typeof initialNotifications)[number];

export default function AdminHeader() {
  const router = useRouter();
  const [notifications, setNotifications] =
    useState<Notification[]>(initialNotifications);

  const [notificationsOpen, setNotificationsOpen] =
    useState(false);

  const [profileOpen, setProfileOpen] = useState(false);

  const notificationRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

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
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  function markAllAsRead() {
    setNotifications((current) =>
      current.map((notification) => ({
        ...notification,
        read: true,
      }))
    );
  }

  function markAsRead(id: number) {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id
          ? {
              ...notification,
              read: true,
            }
          : notification
      )
    );
  }

  function handleNotificationsToggle() {
    setNotificationsOpen((current) => !current);
    setProfileOpen(false);
  }

  function handleProfileToggle() {
    setProfileOpen((current) => !current);
    setNotificationsOpen(false);
  }

  function handleLogout() {
    setProfileOpen(false);
    router.push("/login");
  }

  return (
    <header className="relative z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">
      <div>
        <p className="text-sm text-slate-500">
          Panel administrativo
        </p>

        <h1 className="text-xl font-semibold text-slate-900">
          Residencial Los Pinos
        </h1>
      </div>

      <div className="flex items-center gap-4">
        {/* Notificaciones */}
        <div ref={notificationRef} className="relative">
          <button
            type="button"
            aria-label="Notificaciones"
            onClick={handleNotificationsToggle}
            className="relative rounded-xl p-2 text-slate-600 transition hover:bg-slate-100"
          >
            <Bell size={21} />

            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-semibold leading-none text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 top-12 z-50 w-[380px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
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
                    onClick={markAllAsRead}
                    className="text-xs font-medium text-blue-600 transition hover:text-blue-700"
                  >
                    Marcar todas como leídas
                  </button>
                )}
              </div>

              {/* Lista */}
              <div className="max-h-[420px] overflow-y-auto">
                {notifications.length === 0 ? (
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
                      key={notification.id}
                      type="button"
                      onClick={() =>
                        markAsRead(notification.id)
                      }
                      className={`flex w-full gap-3 border-b border-slate-100 px-5 py-4 text-left transition last:border-b-0 hover:bg-slate-50 ${
                        !notification.read
                          ? "bg-blue-50/40"
                          : "bg-white"
                      }`}
                    >
                      <NotificationIcon
                        type={notification.type}
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <p
                            className={`text-sm ${
                              notification.read
                                ? "font-medium text-slate-700"
                                : "font-semibold text-slate-900"
                            }`}
                          >
                            {notification.title}
                          </p>

                          {!notification.read && (
                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                          )}
                        </div>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          {notification.description}
                        </p>

                        <p className="mt-2 text-xs text-slate-400">
                          {notification.time}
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
              AG
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-sm font-medium text-slate-900">
                Administrador
              </p>

              <p className="text-xs text-slate-500">
                admin@nexoria.com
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
                    AG
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      Administrador
                    </p>

                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      admin@nexoria.com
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
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={18} />

                  Cerrar sesión
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function NotificationIcon({
  type,
}: {
  type: string;
}) {
  switch (type) {
    case "payment":
      return (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <CircleDollarSign size={18} />
        </div>
      );

    case "reservation":
      return (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <CalendarDays size={18} />
        </div>
      );

    case "incident":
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