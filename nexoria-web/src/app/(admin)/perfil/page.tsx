"use client";

import { useState } from "react";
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

export default function ProfilePage() {
  const [profile, setProfile] = useState({
    firstName: "Administrador",
    lastName: "General",
    email: "admin@nexoria.com",
    phone: "5555-0000",
  });

  const [saved, setSaved] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [passwordUpdated, setPasswordUpdated] = useState(false);

  const [passwords, setPasswords] = useState({
    current: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordError, setPasswordError] = useState("");

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    newPassword: false,
    confirmPassword: false,
  });

  function handleSaveProfile() {
    setSaved(true);

    window.setTimeout(() => {
      setSaved(false);
    }, 2500);
  }

  function handleCancelPassword() {
    setPasswordOpen(false);
    setPasswordError("");
    setPasswordUpdated(false);

    setPasswords({
      current: "",
      newPassword: "",
      confirmPassword: "",
    });
  }

  function handlePasswordUpdate() {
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

    if (passwords.newPassword.length < 8) {
      setPasswordError(
        "La nueva contraseña debe tener al menos 8 caracteres."
      );
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError("Las nuevas contraseñas no coinciden.");
      return;
    }

    setPasswordUpdated(true);

    setPasswords({
      current: "",
      newPassword: "",
      confirmPassword: "",
    });

    window.setTimeout(() => {
      setPasswordUpdated(false);
      setPasswordOpen(false);
    }, 2000);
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
              AG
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
                Administrador del residencial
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
                  onChange={(event) =>
                    setProfile({
                      ...profile,
                      firstName: event.target.value,
                    })
                  }
                  className={inputClasses}
                />
              </FormField>

              <FormField label="Apellido">
                <input
                  type="text"
                  value={profile.lastName}
                  onChange={(event) =>
                    setProfile({
                      ...profile,
                      lastName: event.target.value,
                    })
                  }
                  className={inputClasses}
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
                    onChange={(event) =>
                      setProfile({
                        ...profile,
                        email: event.target.value,
                      })
                    }
                    className={`${inputClasses} pl-11`}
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
                    onChange={(event) =>
                      setProfile({
                        ...profile,
                        phone: event.target.value,
                      })
                    }
                    className={`${inputClasses} pl-11`}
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
                    value="Administrador"
                    disabled
                    className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-500"
                  />
                </div>
              </FormField>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
              {saved && (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600">
                  <Check size={17} />
                  Cambios guardados
                </span>
              )}

              <button
                type="button"
                onClick={handleSaveProfile}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                <Save size={17} />
                Guardar cambios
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
                          newPassword:
                            !showPasswords.newPassword,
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
                  <div className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {passwordError}
                  </div>
                )}

                {passwordUpdated && (
                  <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                    <Check size={17} />
                    Contraseña actualizada correctamente.
                  </div>
                )}

                <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={handleCancelPassword}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    <X size={17} />
                    Cancelar
                  </button>

                  <button
                    type="button"
                    onClick={handlePasswordUpdate}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                  >
                    <KeyRound size={17} />
                    Actualizar contraseña
                  </button>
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
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}

const inputClasses =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400";