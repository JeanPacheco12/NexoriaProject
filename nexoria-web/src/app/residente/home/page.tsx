'use client';

import { useRouter } from 'next/navigation';
import {
  CalendarCheck,
  CalendarDays,
  ChevronRight,
  CreditCard,
  Package,
  QrCode,
  Wrench,
} from 'lucide-react';

const RESIDENT_NAME = 'Juan Pérez'; // TODO: reemplazar con el nombre real del residente autenticado

const NEXT_PAYMENT = { amount: 350, dueInDays: 5 };
const PACKAGES_IN_GARITA = 2;
const ACTIVE_RESERVATIONS = 1;

const QUICK_ACTIONS = [
  {
    label: 'Generar QR de Visita',
    description: 'Invita a un visitante autorizado',
    href: '/residente/visitas', // <-- Apunta a la página principal de visitas que sí existe
    icon: QrCode,
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
  },
  {
    label: 'Reservar Amenidad',
    description: 'Salón, cancha o auditorio',
    href: '/residente/reservas', // <-- Apunta a la página de reservas que sí existe
    icon: CalendarDays,
    iconBg: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
  },
  {
    label: 'Reportar Incidencia',
    description: 'Falla o daño en el condominio',
    href: '/residente/perfil', // <-- O puedes redirigirlo temporalmente a perfil o crear su vista de incidencias
    icon: Wrench,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
  },
];

export default function ResidenteHomePage() {
  const router = useRouter();

  return (
    <>
      {/* Hero */}
      <header className="bg-gradient-to-br from-blue-600 to-blue-500 px-5 pb-8 pt-8 text-white">
        <p className="text-sm font-medium text-blue-100">Buenos días</p>
        <h1 className="mt-1 text-2xl font-bold">Hola, {RESIDENT_NAME}</h1>
        <p className="mt-2 text-sm text-blue-100">Resumen de tu condominio</p>
      </header>

      <div className="mx-auto w-full max-w-[430px] space-y-6 px-4 pt-6">
        {/* Tarjetas de resumen */}
        <section className="space-y-3">
          {/* Próximo pago */}
          <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">
            <div>
              <p className="text-xs font-medium text-slate-500">Próximo pago</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                ${NEXT_PAYMENT.amount.toFixed(2)}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">Vence en {NEXT_PAYMENT.dueInDays} días</p>
            </div>
            <div className="rounded-full bg-blue-50 p-3 text-blue-600">
              <CreditCard className="h-6 w-6" />
            </div>
          </div>

          {/* Paquetes en garita */}
          <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">
            <div>
              <p className="text-xs font-medium text-slate-500">Paquetes en la garita</p>
              <p className="mt-1 text-xl font-bold text-slate-900">{PACKAGES_IN_GARITA}</p>
              <p className="mt-0.5 text-xs text-slate-400">Esperando retiro</p>
            </div>
            <div className="rounded-full bg-amber-50 p-3 text-amber-600">
              <Package className="h-6 w-6" />
            </div>
          </div>

          {/* Mis reservas activas */}
          <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">
            <div>
              <p className="text-xs font-medium text-slate-500">Mis reservas activas</p>
              <p className="mt-1 text-xl font-bold text-slate-900">{ACTIVE_RESERVATIONS}</p>
              <p className="mt-0.5 text-xs text-slate-400">Salón / cancha</p>
            </div>
            <div className="rounded-full bg-emerald-50 p-3 text-emerald-600">
              <CalendarCheck className="h-6 w-6" />
            </div>
          </div>
        </section>

        {/* Acciones rápidas */}
        <section>
          <h2 className="mb-3 text-base font-semibold text-slate-900">Acciones rápidas</h2>
          <div className="space-y-3">
            {QUICK_ACTIONS.map(
              ({ label, description, href, icon: Icon, iconBg, iconColor }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => router.push(href)}
                  className="flex w-full items-center gap-4 rounded-2xl bg-white p-4 text-left shadow-sm ring-1 ring-slate-100 transition hover:ring-2 hover:ring-blue-200"
                >
                  <div className={`rounded-2xl p-3 ${iconBg} ${iconColor}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-slate-900">{label}</p>
                    <p className="text-xs text-slate-500">{description}</p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-slate-300" />
                </button>
              )
            )}
          </div>
        </section>
      </div>
    </>
  );
}