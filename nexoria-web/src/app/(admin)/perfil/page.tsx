
"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"
).replace(/\/$/, "");

type Profile = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
};

type ProfileAPI = {
  id_usuario: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string | null;
  rol_usuario: string;
  nivel_cargo: string | null;
};

type Passwords = {
  current: string;
  newPassword: string;
  confirmPassword: string;
};

const emptyProfile: Profile = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
};

const emptyPasswords: Passwords = {
  current: "",
  newPassword: "",
  confirmPassword: "",
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [role, setRole] = useState("ADMIN");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [profileError, setProfileError] = useState("");

  const [passwordOpen, setPasswordOpen] = useState(false);
  const [passwordUpdated, setPasswordUpdated] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const [passwords, setPasswords] =
    useState<Passwords>(emptyPasswords);

  const [passwordError, setPasswordError] = useState("");

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    newPassword: false,
    confirmPassword: false,
  });

  // Consultar los datos reales del administrador.
  useEffect(() => {
    const controller = new AbortController();

    async function cargarPerfil() {
      try {
        setLoading(true);
        setProfileError("");

        const response = await fetch(`${API_URL}/api/perfil`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "No se pudo consultar el perfil."
          );
        }

        const usuario = data as ProfileAPI;

        if (!controller.signal.aborted) {
          setProfile({
            firstName: usuario.nombre ?? "",
            lastName: usuario.apellido ?? "",
            email: usuario.correo ?? "",
            phone: usuario.telefono ?? "",
          });

          setRole(usuario.rol_usuario ?? "ADMIN");
        }
      } catch (error) {
        if (controller.signal.aborted) return;

        setProfileError(
          error instanceof Error
            ? error.message
            : "Ocurrió un error al consultar el perfil."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    cargarPerfil();

    return () => controller.abort();
  }, []);

  const initials =
    `${profile.firstName.trim().charAt(0)}${profile.lastName
      .trim()
      .charAt(0)}`
      .toUpperCase() || "--";

  // Guardar información personal en PostgreSQL.
  async function handleSaveProfile() {
    if (saving || loading) return;

    setSaved(false);
    setProfileError("");

    const nombre = profile.firstName.trim();
    const apellido = profile.lastName.trim();
    const correo = profile.email.trim();
    const telefono = profile.phone.trim();

    if (!nombre || !apellido || !correo) {
      setProfileError(
        "Nombre, apellido y correo electrónico son obligatorios."
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      setProfileError("Ingresa un correo electrónico válido.");
      return;
    }

    if (
      nombre.length > 100 ||
      apellido.length > 100 ||
      correo.length > 150 ||
      telefono.length > 20
    ) {
      setProfileError(
        "Uno o más campos superan la longitud permitida."
      );
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(`${API_URL}/api/perfil`, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre,
          apellido,
          correo,
          telefono,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "No se pudo actualizar el perfil."
        );
      }

      const usuario = data.usuario as ProfileAPI;

      setProfile({
        firstName: usuario.nombre,
        lastName: usuario.apellido,
        email: usuario.correo,
        phone: usuario.telefono ?? "",
      });

      setSaved(true);

      window.setTimeout(() => {
        setSaved(false);
      }, 2500);
    } catch (error) {
      setProfileError(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al actualizar el perfil."
      );
    } finally {
      setSaving(false);
    }
  }

  function handleCancelPassword() {
    if (updatingPassword) return;

    setPasswordOpen(false);
    setPasswordError("");
    setPasswordUpdated(false);
    setPasswords(emptyPasswords);

    setShowPasswords({
      current: false,
      newPassword: false,
      confirmPassword: false,
    });
  }

  // Cambiar contraseña utilizando el backend y bcrypt.
  async function handlePasswordUpdate() {
    if (updatingPassword) return;

    setPasswordError("");
    setPasswordUpdated(false);

    if (
      !passwords.current ||
      !passwords.newPassword ||
      !passwords.confirmPassword
    ) {
      setPasswordError("Completa todos los campos.");
      return;
    }

    if (
      passwords.newPassword.length < 8 ||
      new TextEncoder().encode(passwords.newPassword).length > 72
    ) {
      setPasswordError(
        "La nueva contraseña debe tener al menos 8 caracteres y no superar 72 bytes."
      );
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError("Las nuevas contraseñas no coinciden.");
      return;
    }

    if (passwords.current === passwords.newPassword) {
      setPasswordError(
        "La nueva contraseña debe ser diferente de la actual."
      );
      return;
    }

    try {
      setUpdatingPassword(true);

      const response = await fetch(
        `${API_URL}/api/perfil/password`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            password_actual: passwords.current,
            password_nueva: passwords.newPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "No se pudo cambiar la contraseña."
        );
      }

      setPasswords(emptyPasswords);
      setPasswordUpdated(true);

      setShowPasswords({
        current: false,
        newPassword: false,
        confirmPassword: false,
      });
    } catch (error) {
      setPasswordError(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al cambiar la contraseña."
      );
    } finally {
      setUpdatingPassword(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm text-slate-500">
            Cargando perfil del administrador...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Encabezado */}
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Mi perfil
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Administra la información asociada a tu cuenta.
          </p>
        </div>

        {/* Resumen del perfil */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-blue-100 text-2xl font-semibold text-blue-700">
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-semibold text-slate-900">
                {profile.firstName} {profile.lastName}
              </h2>

              <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                <Mail size={16} />
                {profile.email}
              </div>

              <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700">
                <ShieldCheck size={15} />
                {role === "ADMIN"
                  ? "Administrador del residencial"
                  : role}
              </div>
            </div>
          </div>
        </section>

        {/* Información personal */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-start gap-3 border-b border-slate-100 px-5 py-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <UserRound size={21} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Información personal
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Actualiza los datos principales de tu cuenta.
              </p>
            </div>
          </div>

          <div className="p-5">
            <div className="grid gap-5 md:grid-cols-2">
              <FormField label="Nombre">
                <input
                  type="text"
                  value={profile.firstName}
                  onChange={(event) => {
                    setSaved(false);
                    setProfile({
                      ...profile,
                      firstName: event.target.value,
                    });
                  }}
                  className={inputClasses}
                  maxLength={100}
                />
              </FormField>

              <FormField label="Apellido">
                <input
                  type="text"
                  value={profile.lastName}
                  onChange={(event) => {
                    setSaved(false);
                    setProfile({
                      ...profile,
                      lastName: event.target.value,
                    });
                  }}
                  className={inputClasses}
                  maxLength={100}
                />
              </FormField>

              <FormField label="Correo electrónico">
                <div className="relative">
                  <Mail
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="email"
                    value={profile.email}
                    onChange={(event) => {
                      setSaved(false);
                      setProfile({
                        ...profile,
                        email: event.target.value,
                      });
                    }}
                    className={`${inputClasses} pl-11`}
                    maxLength={150}
                  />
                </div>
              </FormField>

              <FormField label="Teléfono">
                <div className="relative">
                  <Phone
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(event) => {
                      setSaved(false);
                      setProfile({
                        ...profile,
                        phone: event.target.value,
                      });
                    }}
                    className={`${inputClasses} pl-11`}
                    maxLength={20}
                  />
                </div>
              </FormField>

              <FormField
                label="Rol"
                description="El rol es asignado por el sistema y no puede modificarse desde el perfil."
              >
                <div className="relative">
                  <ShieldCheck
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    value={
                      role === "ADMIN" ? "Administrador" : role
                    }
                    disabled
                    className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-500"
                  />
                </div>
              </FormField>
            </div>

            {profileError && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
              >
                {profileError}
              </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
              {saved && (
                <span
                  role="status"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600"
                >
                  <Check size={17} />
                  Cambios guardados
                </span>
              )}

              <button
                type="button"
                onClick={handleSaveProfile}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save size={17} />
                {saving ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </div>
        </section>

        {/* Seguridad */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-start gap-3 border-b border-slate-100 px-5 py-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <KeyRound size={21} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Seguridad
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Administra la contraseña utilizada para acceder a tu cuenta.
              </p>
            </div>
          </div>

          <div className="p-5">
            {!passwordOpen ? (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-700">
                    Contraseña
                  </p>

                  <p className="mt-1 text-sm tracking-widest text-slate-500">
                    ••••••••••••
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setPasswordOpen(true);
                    setPasswordUpdated(false);
                    setPasswordError("");
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <KeyRound size={17} />
                  Cambiar contraseña
                </button>
              </div>
            ) : (
              <div>
                <div className="grid gap-5 md:grid-cols-3">
                  <FormField label="Contraseña actual">
                    <PasswordField
                      value={passwords.current}
                      visible={showPasswords.current}
                      onChange={(value) =>
                        setPasswords({
                          ...passwords,
                          current: value,
                        })
                      }
                      onToggleVisibility={() =>
                        setShowPasswords({
                          ...showPasswords,
                          current: !showPasswords.current,
                        })
                      }
                    />
                  </FormField>

                  <FormField label="Nueva contraseña">
                    <PasswordField
                      value={passwords.newPassword}
                      visible={showPasswords.newPassword}
                      onChange={(value) =>
                        setPasswords({
                          ...passwords,
                          newPassword: value,
                        })
                      }
                      onToggleVisibility={() =>
                        setShowPasswords({
                          ...showPasswords,
                          newPassword: !showPasswords.newPassword,
                        })
                      }
                    />
                  </FormField>

                  <FormField label="Confirmar contraseña">
                    <PasswordField
                      value={passwords.confirmPassword}
                      visible={showPasswords.confirmPassword}
                      onChange={(value) =>
                        setPasswords({
                          ...passwords,
                          confirmPassword: value,
                        })
                      }
                      onToggleVisibility={() =>
                        setShowPasswords({
                          ...showPasswords,
                          confirmPassword:
                            !showPasswords.confirmPassword,
                        })
                      }
                    />
                  </FormField>
                </div>

                {passwordError && (
                  <div
                    role="alert"
                    className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
                  >
                    {passwordError}
                  </div>
                )}

                {passwordUpdated && (
                  <div
                    role="status"
                    className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
                  >
                    <Check size={17} />
                    Contraseña actualizada correctamente.
                  </div>
                )}

                <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={handleCancelPassword}
                    disabled={updatingPassword}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    <X size={17} />
                    {passwordUpdated ? "Cerrar" : "Cancelar"}
                  </button>

                  {!passwordUpdated && (
                    <button
                      type="button"
                      onClick={handlePasswordUpdate}
                      disabled={updatingPassword}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50"
                    >
                      <KeyRound size={17} />
                      {updatingPassword
                        ? "Actualizando..."
                        : "Actualizar contraseña"}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function FormField({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>

      {children}

      {description && (
        <p className="mt-2 text-xs leading-5 text-slate-500">
          {description}
        </p>
      )}
    </div>
  );
}

function PasswordField({
  value,
  visible,
  onChange,
  onToggleVisibility,
}: {
  value: string;
  visible: boolean;
  onChange: (value: string) => void;
  onToggleVisibility: () => void;
}) {
  return (
    <div className="relative">
      <input
        type={visible ? "text" : "password"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="••••••••"
        autoComplete="new-password"
        className={`${inputClasses} pr-11`}
      />

      <button
        type="button"
        onClick={onToggleVisibility}
        aria-label={
          visible ? "Ocultar contraseña" : "Mostrar contraseña"
        }
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
      >
        {visible ? (
          <EyeOff size={18} />
        ) : (
          <Eye size={18} />
        )}
      </button>
    </div>
  );
}

const inputClasses =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400";
