
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  Building2,
  Check,
  CircleDollarSign,
  Eye,
  Save,
  Settings,
} from "lucide-react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"
).replace(/\/$/, "");

type ResidentialSettings = {
  name: string;
  address: string;
  phone: string;
  email: string;
};

type FinancialSettings = {
  monthlyFee: string;
  paymentDay: string;
  lateFee: string;
};

type NotificationSettings = {
  incidents: boolean;
  payments: boolean;
  reservations: boolean;
  visitors: boolean;
  assemblies: boolean;
};

type DisplaySettings = {
  density: "comfortable" | "compact";
  recordsPerPage: string;
  summaryCards: boolean;
  secondaryInformation: boolean;
  theme: "light" | "dark";
};

type ConfiguracionAPI = {
  id_condominio: number;
  nombre_condominio: string;
  direccion: string;
  telefono: string | null;
  correo_contacto: string | null;
  cuota_mensual: string | number | null;
  dia_limite_pago: number | null;
  recargo_mora: string | number | null;
};

const defaultNotifications: NotificationSettings = {
  incidents: true,
  payments: true,
  reservations: true,
  visitors: false,
  assemblies: true,
};

const defaultDisplay: DisplaySettings = {
  density: "comfortable",
  recordsPerPage: "10",
  summaryCards: true,
  secondaryInformation: true,
  theme: "light",
};

const emptyResidential: ResidentialSettings = {
  name: "",
  address: "",
  phone: "",
  email: "",
};

const emptyFinancial: FinancialSettings = {
  monthlyFee: "0",
  paymentDay: "10",
  lateFee: "0",
};

export default function ConfigurationPage() {
  const [residential, setResidential] =
    useState<ResidentialSettings>(emptyResidential);

  const [financial, setFinancial] =
    useState<FinancialSettings>(emptyFinancial);

  const [notifications, setNotifications] =
    useState<NotificationSettings>(defaultNotifications);

  const [display, setDisplay] =
    useState<DisplaySettings>(defaultDisplay);

  const [savedSection, setSavedSection] = useState<string | null>(null);
  const [savingSection, setSavingSection] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sectionError, setSectionError] = useState<string | null>(null);

  const [loadedFromDatabase, setLoadedFromDatabase] = useState(false);

  // Cargar información real de PostgreSQL.
  const cargarConfiguracion = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/configuracion`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        signal,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "No se pudo cargar la configuración."
        );
      }

      const config = data as ConfiguracionAPI;

      if (!signal?.aborted) {
        setResidential({
          name: config.nombre_condominio ?? "",
          address: config.direccion ?? "",
          phone: config.telefono ?? "",
          email: config.correo_contacto ?? "",
        });

        setFinancial({
          monthlyFee: String(config.cuota_mensual ?? 0),
          paymentDay: String(config.dia_limite_pago ?? 10),
          lateFee: String(config.recargo_mora ?? 0),
        });

        setLoadedFromDatabase(true);
      }
    } catch (err) {
      if (signal?.aborted) return;

      setLoadedFromDatabase(false);

      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al cargar la configuración."
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    cargarConfiguracion(controller.signal);

    // Recuperar preferencias almacenadas en el navegador.
    try {
      const savedNotifications = localStorage.getItem(
        "nexoria_admin_notifications"
      );

      const savedDisplay = localStorage.getItem(
        "nexoria_admin_display"
      );

      if (savedNotifications) {
        const parsed = JSON.parse(savedNotifications);

        setNotifications({
          ...defaultNotifications,
          ...parsed,
        });
      }

      if (savedDisplay) {
        const parsed = JSON.parse(savedDisplay);

        setDisplay({
          ...defaultDisplay,
          ...parsed,
          theme: "light",
        });
      }
    } catch (err) {
      console.error("Error al cargar preferencias locales:", err);
    }

    return () => controller.abort();
  }, [cargarConfiguracion]);

  function mostrarGuardado(section: string) {
    setSavedSection(section);

    window.setTimeout(() => {
      setSavedSection((current) =>
        current === section ? null : current
      );
    }, 2500);
  }

  // Guardar información general y financiera.
  // El endpoint PUT actualiza ambas secciones juntas.
  async function guardarConfiguracion(section: "residential" | "financial") {
    if (savingSection || !loadedFromDatabase) return;

    setSectionError(null);
    setError("");
    setSavedSection(null);

    const nombre = residential.name.trim();
    const direccion = residential.address.trim();
    const correo = residential.email.trim();

    if (!nombre || !direccion) {
      setSectionError(section);
      setError("El nombre y la dirección del residencial son obligatorios.");
      return;
    }

    if (residential.phone.trim().length > 20) {
      setSectionError(section);
      setError("El teléfono no puede superar los 20 caracteres.");
      return;
    }

    if (correo.length > 150) {
      setSectionError(section);
      setError("El correo de contacto es demasiado largo.");
      return;
    }

    if (correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      setSectionError(section);
      setError("Ingresa un correo de contacto válido.");
      return;
    }

    const cuota = Number(financial.monthlyFee);
    const dia = Number(financial.paymentDay);
    const mora = Number(financial.lateFee);

    if (
      !financial.monthlyFee.trim() ||
      !financial.lateFee.trim() ||
      !Number.isFinite(cuota) ||
      !Number.isFinite(mora) ||
      cuota < 0 ||
      mora < 0 ||
      cuota > 99999999.99 ||
      mora > 99999999.99
    ) {
      setSectionError(section);
      setError("La cuota mensual y el recargo deben ser montos válidos.");
      return;
    }

    if (
      !financial.paymentDay.trim() ||
      !Number.isInteger(dia) ||
      dia < 1 ||
      dia > 31
    ) {
      setSectionError(section);
      setError("El día límite de pago debe estar entre 1 y 31.");
      return;
    }

    try {
      setSavingSection(section);

      const response = await fetch(`${API_URL}/api/configuracion`, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre_condominio: nombre,
          direccion,
          telefono: residential.phone.trim(),
          correo_contacto: correo,
          cuota_mensual: cuota,
          dia_limite_pago: dia,
          recargo_mora: mora,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "No se pudo guardar la configuración."
        );
      }

      mostrarGuardado(section);
    } catch (err) {
      setSectionError(section);

      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al guardar la configuración."
      );
    } finally {
      setSavingSection(null);
    }
  }

  // Guardar preferencias locales de notificación.
  function guardarNotificaciones() {
    setError("");
    setSectionError(null);

    try {
      localStorage.setItem(
        "nexoria_admin_notifications",
        JSON.stringify(notifications)
      );

      mostrarGuardado("notifications");
    } catch {
      setSectionError("notifications");
      setError("No se pudieron guardar las preferencias en este navegador.");
    }
  }

  // Guardar preferencias locales de apariencia.
  function guardarApariencia() {
    setError("");
    setSectionError(null);

    try {
      localStorage.setItem(
        "nexoria_admin_display",
        JSON.stringify(display)
      );

      mostrarGuardado("display");
    } catch {
      setSectionError("display");
      setError("No se pudieron guardar las preferencias en este navegador.");
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm text-slate-500">
            Cargando configuración...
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
            Configuración
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Administra la información y preferencias generales del residencial.
          </p>
        </div>

        {error && !sectionError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}

            {!loadedFromDatabase && (
              <button
                type="button"
                onClick={() => cargarConfiguracion()}
                className="ml-3 font-semibold underline"
              >
                Reintentar
              </button>
            )}
          </div>
        )}

        {/* Información del residencial */}
        <ConfigurationSection
          icon={<Building2 size={21} />}
          title="Información del residencial"
          description="Datos generales y de contacto del residencial."
        >
          <div className="grid gap-5 md:grid-cols-2">
            <FormField label="Nombre del residencial">
              <input
                type="text"
                value={residential.name}
                onChange={(e) =>
                  setResidential({
                    ...residential,
                    name: e.target.value,
                  })
                }
                className={inputClasses}
                maxLength={150}
              />
            </FormField>

            <FormField label="Teléfono">
              <input
                type="tel"
                value={residential.phone}
                onChange={(e) =>
                  setResidential({
                    ...residential,
                    phone: e.target.value,
                  })
                }
                className={inputClasses}
                maxLength={20}
              />
            </FormField>

            <FormField label="Dirección">
              <input
                type="text"
                value={residential.address}
                onChange={(e) =>
                  setResidential({
                    ...residential,
                    address: e.target.value,
                  })
                }
                className={inputClasses}
              />
            </FormField>

            <FormField label="Correo de contacto">
              <input
                type="email"
                value={residential.email}
                onChange={(e) =>
                  setResidential({
                    ...residential,
                    email: e.target.value,
                  })
                }
                className={inputClasses}
                maxLength={150}
              />
            </FormField>
          </div>

          <SectionActions
            saved={savedSection === "residential"}
            saving={savingSection === "residential"}
            disabled={!!savingSection || !loadedFromDatabase}
            onSave={() => guardarConfiguracion("residential")}
          />

          {sectionError === "residential" && (
            <ErrorMessage message={error} />
          )}
        </ConfigurationSection>

        {/* Configuración financiera */}
        <ConfigurationSection
          icon={<CircleDollarSign size={21} />}
          title="Configuración financiera"
          description="Define los parámetros generales utilizados para cuotas y cobros."
        >
          <div className="grid gap-5 md:grid-cols-3">
            <FormField
              label="Cuota ordinaria mensual"
              description="Monto mensual aplicado a cada propiedad."
            >
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                  Q
                </span>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={financial.monthlyFee}
                  onChange={(e) =>
                    setFinancial({
                      ...financial,
                      monthlyFee: e.target.value,
                    })
                  }
                  className={`${inputClasses} pl-9`}
                />
              </div>
            </FormField>

            <FormField
              label="Día límite de pago"
              description="Día del mes establecido para realizar el pago."
            >
              <input
                type="number"
                min="1"
                max="31"
                step="1"
                value={financial.paymentDay}
                onChange={(e) =>
                  setFinancial({
                    ...financial,
                    paymentDay: e.target.value,
                  })
                }
                className={inputClasses}
              />
            </FormField>

            <FormField
              label="Recargo por mora"
              description="Monto aplicado cuando una cuota vence."
            >
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                  Q
                </span>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={financial.lateFee}
                  onChange={(e) =>
                    setFinancial({
                      ...financial,
                      lateFee: e.target.value,
                    })
                  }
                  className={`${inputClasses} pl-9`}
                />
              </div>
            </FormField>
          </div>

          <SectionActions
            saved={savedSection === "financial"}
            saving={savingSection === "financial"}
            disabled={!!savingSection || !loadedFromDatabase}
            onSave={() => guardarConfiguracion("financial")}
          />

          {sectionError === "financial" && (
            <ErrorMessage message={error} />
          )}
        </ConfigurationSection>

        {/* Notificaciones */}
        <ConfigurationSection
          icon={<Bell size={21} />}
          title="Notificaciones"
          description="Selecciona los eventos sobre los que deseas recibir avisos."
        >
          <div className="divide-y divide-slate-100">
            <SettingToggle
              title="Nuevas incidencias"
              description="Recibir un aviso cuando se registre una nueva incidencia."
              checked={notifications.incidents}
              onChange={(checked) =>
                setNotifications({
                  ...notifications,
                  incidents: checked,
                })
              }
            />

            <SettingToggle
              title="Pagos registrados"
              description="Recibir un aviso cuando se registre un nuevo pago."
              checked={notifications.payments}
              onChange={(checked) =>
                setNotifications({
                  ...notifications,
                  payments: checked,
                })
              }
            />

            <SettingToggle
              title="Reservaciones de amenidades"
              description="Recibir avisos relacionados con nuevas reservaciones."
              checked={notifications.reservations}
              onChange={(checked) =>
                setNotifications({
                  ...notifications,
                  reservations: checked,
                })
              }
            />

            <SettingToggle
              title="Accesos de visitantes"
              description="Recibir un aviso cuando se registre el acceso de un visitante."
              checked={notifications.visitors}
              onChange={(checked) =>
                setNotifications({
                  ...notifications,
                  visitors: checked,
                })
              }
            />

            <SettingToggle
              title="Votaciones y asambleas"
              description="Recibir avisos relacionados con nuevas votaciones o asambleas."
              checked={notifications.assemblies}
              onChange={(checked) =>
                setNotifications({
                  ...notifications,
                  assemblies: checked,
                })
              }
            />
          </div>

          <p className="mt-5 text-xs text-slate-500">
            Estas preferencias se guardan en este navegador. Su
            integración con el sistema de notificaciones está pendiente.
          </p>

          <SectionActions
            saved={savedSection === "notifications"}
            saving={false}
            disabled={false}
            onSave={guardarNotificaciones}
          />

          {sectionError === "notifications" && (
            <ErrorMessage message={error} />
          )}
        </ConfigurationSection>

        {/* Apariencia */}
        <ConfigurationSection
          icon={<Eye size={21} />}
          title="Apariencia y visualización"
          description="Personaliza cómo deseas visualizar la información dentro de NEXORIA."
        >
          <div className="space-y-6">
            {/* Densidad */}
            <div>
              <p className="text-sm font-medium text-slate-700">
                Densidad de información
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Define cuánto espacio se utiliza para mostrar registros y
                elementos.
              </p>

              <div className="mt-3 flex flex-wrap gap-3">
                <ChoiceButton
                  selected={display.density === "comfortable"}
                  onClick={() =>
                    setDisplay({
                      ...display,
                      density: "comfortable",
                    })
                  }
                >
                  Cómoda
                </ChoiceButton>

                <ChoiceButton
                  selected={display.density === "compact"}
                  onClick={() =>
                    setDisplay({
                      ...display,
                      density: "compact",
                    })
                  }
                >
                  Compacta
                </ChoiceButton>
              </div>
            </div>

            {/* Registros */}
            <div className="max-w-xs">
              <FormField
                label="Registros por página"
                description="Cantidad predeterminada de registros mostrados en los listados."
              >
                <select
                  value={display.recordsPerPage}
                  onChange={(e) =>
                    setDisplay({
                      ...display,
                      recordsPerPage: e.target.value,
                    })
                  }
                  className={inputClasses}
                >
                  <option value="10">10 registros</option>
                  <option value="25">25 registros</option>
                  <option value="50">50 registros</option>
                </select>
              </FormField>
            </div>

            <div className="divide-y divide-slate-100 border-t border-slate-100">
              <SettingToggle
                title="Mostrar tarjetas de resumen"
                description="Mostrar indicadores rápidos en las pantallas principales."
                checked={display.summaryCards}
                onChange={(checked) =>
                  setDisplay({
                    ...display,
                    summaryCards: checked,
                  })
                }
              />

              <SettingToggle
                title="Mostrar información secundaria"
                description="Mostrar datos adicionales dentro de tablas y listados."
                checked={display.secondaryInformation}
                onChange={(checked) =>
                  setDisplay({
                    ...display,
                    secondaryInformation: checked,
                  })
                }
              />
            </div>

            {/* Tema */}
            <div className="border-t border-slate-100 pt-6">
              <p className="text-sm font-medium text-slate-700">
                Tema
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Selecciona la apariencia general de la plataforma.
              </p>

              <div className="mt-3 flex flex-wrap gap-3">
                <ChoiceButton
                  selected={display.theme === "light"}
                  onClick={() =>
                    setDisplay({
                      ...display,
                      theme: "light",
                    })
                  }
                >
                  Claro
                </ChoiceButton>

                <button
                  type="button"
                  disabled
                  className="cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-400"
                  title="Disponible próximamente"
                >
                  Oscuro
                  <span className="ml-2 text-xs">Próximamente</span>
                </button>
              </div>
            </div>
          </div>

          <p className="mt-5 text-xs text-slate-500">
            Estas preferencias se guardan en este navegador. Su
            aplicación al resto de las pantallas está pendiente.
          </p>

          <SectionActions
            saved={savedSection === "display"}
            saving={false}
            disabled={false}
            onSave={guardarApariencia}
          />

          {sectionError === "display" && (
            <ErrorMessage message={error} />
          )}
        </ConfigurationSection>

        {/* Configuración general */}
        <ConfigurationSection
          icon={<Settings size={21} />}
          title="Configuración general"
          description="Parámetros generales utilizados dentro del residencial."
        >
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 py-6">
            <p className="text-sm font-medium text-slate-700">
              Sin configuraciones adicionales por ahora
            </p>

            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
              Esta sección podrá incorporar nuevos parámetros conforme se
              integren el backend y las necesidades específicas de cada
              residencial.
            </p>
          </div>
        </ConfigurationSection>
      </div>
    </main>
  );
}

function ConfigurationSection({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start gap-3 border-b border-slate-100 px-5 py-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          {icon}
        </div>

        <div>
          <h2 className="font-semibold text-slate-900">
            {title}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {description}
          </p>
        </div>
      </div>

      <div className="p-5">
        {children}
      </div>
    </section>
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

function SettingToggle({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-6 py-4 first:pt-0 last:pb-0">
      <div>
        <p className="text-sm font-medium text-slate-700">
          {title}
        </p>

        <p className="mt-1 text-sm text-slate-500">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-label={title}
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-slate-900" : "bg-slate-200"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

function ChoiceButton({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
        selected
          ? "border-slate-900 bg-slate-900 text-white"
          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
      }`}
    >
      {selected && <Check size={16} />}
      {children}
    </button>
  );
}

function SectionActions({
  saved,
  saving,
  disabled,
  onSave,
}: {
  saved: boolean;
  saving: boolean;
  disabled: boolean;
  onSave: () => void;
}) {
  return (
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
        onClick={onSave}
        disabled={disabled}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Save size={17} />
        {saving ? "Guardando..." : "Guardar cambios"}
      </button>
    </div>
  );
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      {message}
    </p>
  );
}

const inputClasses =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400";
