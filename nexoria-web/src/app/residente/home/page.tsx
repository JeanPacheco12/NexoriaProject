
'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/apiClient';
import {
  CalendarCheck,
  CalendarDays,
  ChevronRight,
  CreditCard,
  Package,
  QrCode,
  Wrench,
} from 'lucide-react';

interface UserData {
  nombre?: string;
  apellido?: string;
  rol_usuario?: string;
}

interface Reserva {
  id_reserva?: number;
  estado_reserva?: string;
}

const QUICK_ACTIONS = [
  {
    label: 'Generar QR de Visita',
    description: 'Invita a un visitante autorizado',
    href: '/residente/visitas',
    icon: QrCode,
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
  },
  {
    label: 'Reservar Amenidad',
    description: 'Salón, cancha o auditorio',
    href: '/residente/reservas',
    icon: CalendarDays,
    iconBg: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
  },
  {
    label: 'Reportar Incidencia',
    description: 'Funcionalidad en desarrollo',
    href: '',
    icon: Wrench,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
  },
];

export default function ResidenteHomePage() {
  const router = useRouter();
  const [nombre, setNombre] = useState('Residente');
  const [reservas, setReservas] = useState<number | null>(null);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const usuarioRes = await apiFetch('/api/auth/me');
        if (!usuarioRes.ok) {
          router.replace('/login');
          return;
        }

        const usuarioData = await usuarioRes.json();
        const usuario: UserData = usuarioData.usuario ?? usuarioData;

        if (usuario.rol_usuario !== 'RESIDENTE') {
          router.replace('/login');
          return;
        }

        const nombreCompleto = [
          usuario.nombre,
          usuario.apellido,
        ].filter(Boolean).join(' ');

        setNombre(nombreCompleto || 'Residente');

        const reservasRes = await apiFetch('/api/residente/reservas');
        if (reservasRes.ok) {
          const data = await reservasRes.json();
          const lista: Reserva[] = Array.isArray(data)
            ? data
            : Array.isArray(data.reservas)
              ? data.reservas
              : [];

          const activas = lista.filter(
            (r) =>
              r.estado_reserva === 'PENDIENTE' ||
              r.estado_reserva === 'CONFIRMADA'
          );
          setReservas(activas.length);
        }
      } catch (error) {
        console.error('Error cargando inicio:', error);
      }
    };

    cargarDatos();
  }, [router]);

  const hora = new Date().getHours();
  const saludo =
    hora < 12 ? 'Buenos días' :
    hora < 18 ? 'Buenas tardes' : 'Buenas noches';

  return (
    <>
      <header className="bg-gradient-to-br from-blue-600 to-blue-500 px-5 pb-8 pt-8 text-white">
        <p className="text-sm font-medium text-blue-100">{saludo}</p>
        <h1 className="mt-1 text-2xl font-bold">Hola, {nombre}</h1>
        <p className="mt-2 text-sm text-blue-100">
          Resumen de tu condominio
        </p>
      </header>

      <div className="mx-auto w-full max-w-[430px] space-y-6 px-4 pt-6">
        <section className="space-y-3">
          <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Próximo pago
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                Por consultar
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                Estado de cuenta pendiente de integrar
              </p>
            </div>
            <div className="rounded-full bg-blue-50 p-3 text-blue-600">
              <CreditCard className="h-6 w-6" />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Paquetes en la garita
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                Por consultar
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                Servicio pendiente de integrar
              </p>
            </div>
            <div className="rounded-full bg-amber-50 p-3 text-amber-600">
              <Package className="h-6 w-6" />
            </div>
          </div>

          <div
            onClick={() => router.push('/residente/reservas')}
            className="flex cursor-pointer items-center justify-between rounded-2xl bg-white p-4 shadow-sm"
          >
            <div>
              <p className="text-xs font-medium text-slate-500">
                Mis reservas activas
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {reservas === null ? 'Por consultar' : reservas}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                Pendientes y confirmadas
              </p>
            </div>
            <div className="rounded-full bg-emerald-50 p-3 text-emerald-600">
              <CalendarCheck className="h-6 w-6" />
            </div>
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-base font-semibold text-slate-900">
            Acciones rápidas
          </h2>
          <div className="space-y-3">
            {QUICK_ACTIONS.map(
              ({ label, description, href, icon: Icon, iconBg, iconColor }) => (
                <button
                  key={label}
                  type="button"
                  disabled={!href}
                  onClick={() => href && router.push(href)}
                  className="flex w-full items-center gap-4 rounded-2xl bg-white p-4 text-left shadow-sm ring-1 ring-slate-100 transition hover:ring-2 hover:ring-blue-200 disabled:opacity-60"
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
