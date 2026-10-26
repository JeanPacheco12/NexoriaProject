'use client';

import { apiFetch } from '@/lib/apiClient';
import { useState, useEffect } from 'react';
import {
  CalendarDays,
  Trophy,
  Users,
  UtensilsCrossed,
  Waves,
  type LucideIcon,
} from 'lucide-react';

type AmenityStatus = 'Disponible' | 'Ocupada' | 'Solicitada';

interface Amenity {
  id: string;
  name: string;
  capacity: string;
  status: AmenityStatus;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
}

const AMENITIES: Amenity[] = [
  {
    id: 'salon-social',
    name: 'Salón Social',
    capacity: 'Hasta 60 personas',
    status: 'Disponible',
    icon: UtensilsCrossed,
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
  },
  {
    id: 'cancha-futbol',
    name: 'Cancha de Fútbol',
    capacity: '10 vs 10',
    status: 'Disponible',
    icon: Trophy,
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
  },
  {
    id: 'cancha-basquet',
    name: 'Cancha de Basquet',
    capacity: '5 vs 5',
    status: 'Ocupada',
    icon: Trophy,
    iconBg: 'bg-slate-100',
    iconColor: 'text-slate-500',
  },
  {
    id: 'salon-eventos',
    name: 'Salón de Eventos',
    capacity: 'Hasta 120 personas',
    status: 'Disponible',
    icon: CalendarDays,
    iconBg: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
  },
  {
    id: 'jacuzzi',
    name: 'Jacuzzi',
    capacity: '4 personas',
    status: 'Disponible',
    icon: Waves,
    iconBg: 'bg-cyan-50',
    iconColor: 'text-cyan-600',
  },
];

const STATUS_STYLES: Record<AmenityStatus, string> = {
  Disponible: 'bg-emerald-50 text-emerald-600',
  Ocupada: 'bg-rose-50 text-rose-600',
  Solicitada: 'bg-blue-50 text-blue-600',
};

export default function ResidenteReservasPage() {
  const [amenities, setAmenities] = useState<Amenity[]>(AMENITIES);

  // 1. Efecto para leer las reservas desde la base de datos al cargar la página
  useEffect(() => {
    const fetchMisReservas = async () => {
      try {
        const res = await apiFetch('/api/residente/reservas');
        if (res.ok) {
          const misReservas = await res.json();
          
          setAmenities(prev => prev.map(amenidad => {
            const dbId = amenidad.id === 'salon-social' ? 1 : amenidad.id === 'cancha-futbol' ? 2 : 3;
            const reservaEncontrada = misReservas.find((r: any) => r.id_amenidad === dbId);
            
            if (reservaEncontrada) {
              const estadoVisual = reservaEncontrada.estado_reserva === 'PENDIENTE' ? 'Solicitada' 
                                 : reservaEncontrada.estado_reserva === 'CONFIRMADA' ? 'Ocupada' 
                                 : amenidad.status;
              return { ...amenidad, status: estadoVisual };
            }
            return amenidad;
          }));
        }
      } catch (error) {
        console.error("Error cargando reservas:", error);
      }
    };

    fetchMisReservas();
  }, []);

  // 2. Función para guardar una nueva reserva
  const handleReserve = async (id: string) => {
    const dbAmenityId = id === 'salon-social' ? 1 : id === 'cancha-futbol' ? 2 : 3;

    try {
      const res = await apiFetch('/api/residente/reservas', {
        method: 'POST',
        body: JSON.stringify({
          id_amenidad: dbAmenityId,
          fecha_reserva: new Date().toISOString()
        })
      });

      if (res.ok) {
        setAmenities((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status: 'Solicitada' } : a))
        );
        alert("¡Reserva guardada exitosamente en la base de datos!");
      } else {
        const errorData = await res.json();
        alert("Error al reservar: " + (errorData.error || "Revisa los logs"));
      }
    } catch (err) {
      console.error("Error de conexión:", err);
      alert("Error de red al intentar reservar.");
    }
  };

  // 3. Interfaz visual
  return (
    <>
      <header className="bg-gradient-to-br from-blue-600 to-blue-500 px-5 pb-8 pt-8 text-white">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-white/15 p-3">
            <CalendarDays className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Reservas</h1>
            <p className="text-sm text-blue-100">Salón social, canchas y amenidades</p>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[430px] space-y-4 px-4 pt-6">
        {amenities.map((amenity) => {
          const Icon = amenity.icon;
          const isAvailable = amenity.status === 'Disponible';

          return (
            <div key={amenity.id} className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className={`rounded-2xl p-3 ${amenity.iconBg} ${amenity.iconColor}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{amenity.name}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                      <Users className="h-3.5 w-3.5" />
                      {amenity.capacity}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[amenity.status]}`}
                >
                  {amenity.status}
                </span>
              </div>

              {isAvailable ? (
                <button
                  type="button"
                  onClick={() => handleReserve(amenity.id)}
                  className="mt-3 w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Reservar
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  className="mt-3 w-full rounded-xl bg-slate-100 py-2.5 text-sm font-semibold text-slate-400"
                >
                  {amenity.status}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
