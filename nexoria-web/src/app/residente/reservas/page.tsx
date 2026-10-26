
'use client';

import { apiFetch } from '@/lib/apiClient';
import { useState, useEffect, useCallback } from 'react';
import {
  CalendarDays,
  Trophy,
  Users,
  UtensilsCrossed,
  Waves,
  type LucideIcon,
} from 'lucide-react';

interface Amenity {
  id_amenidad: number;
  nombre_amenidad: string;
  descripcion?: string;
  capacidad?: number;
  estado_administrativo?: string;
  duracion_minima?: number;
}

interface Reserva {
  id_reserva: number;
  id_amenidad: number;
  fecha_inicio: string;
  fecha_fin: string;
  estado_reserva: string;
}

const getIcon = (name: string): LucideIcon => {
  const n = name.toLowerCase();
  if (n.includes('cancha')) return Trophy;
  if (n.includes('piscina') || n.includes('jacuzzi')) return Waves;
  if (n.includes('salón') || n.includes('salon')) return UtensilsCrossed;
  return CalendarDays;
};

const getDateTimeLocal = (hoursAhead: number) => {
  const date = new Date(Date.now() + hoursAhead * 3600000);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
};

export default function ResidenteReservasPage() {
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [fechaInicio, setFechaInicio] = useState(getDateTimeLocal(24));
  const [fechaFin, setFechaFin] = useState(getDateTimeLocal(26));
  const [saving, setSaving] = useState(false);

  const cargarDatos = useCallback(async () => {
    try {
      setError('');

      const [amenidadesRes, reservasRes] = await Promise.all([
        apiFetch('/api/amenidades'),
        apiFetch('/api/residente/reservas'),
      ]);

      if (!amenidadesRes.ok) {
        throw new Error(`No se pudieron consultar las amenidades (${amenidadesRes.status})`);
      }
      if (!reservasRes.ok) {
        throw new Error(`No se pudieron consultar las reservas (${reservasRes.status})`);
      }

      const amenidadesData = await amenidadesRes.json();
      const reservasData = await reservasRes.json();

      const listaAmenidades = Array.isArray(amenidadesData)
        ? amenidadesData
        : amenidadesData.amenidades ?? [];

      const listaReservas = Array.isArray(reservasData)
        ? reservasData
        : reservasData.reservas ?? [];

      if (!Array.isArray(listaAmenidades) || !Array.isArray(listaReservas)) {
        throw new Error('El servidor devolvió un formato no reconocido');
      }

      setAmenities(listaAmenidades);
      setReservas(listaReservas);
    } catch (err) {
      console.error('Error cargando amenidades:', err);
      setError(err instanceof Error ? err.message : 'Error al cargar datos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const handleReserve = async (idAmenidad: number) => {
    if (!fechaInicio || !fechaFin) {
      alert('Selecciona fecha de inicio y finalización.');
      return;
    }

    const inicio = new Date(fechaInicio);
    const fin = new Date(fechaFin);

    if (
      !Number.isFinite(inicio.getTime()) ||
      !Number.isFinite(fin.getTime()) ||
      inicio <= new Date() ||
      fin <= inicio
    ) {
      alert('Selecciona un período futuro válido.');
      return;
    }

    setSaving(true);
    try {
      const res = await apiFetch('/api/residente/reservas', {
        method: 'POST',
        body: JSON.stringify({
          id_amenidad: idAmenidad,
          fecha_inicio: inicio.toISOString(),
          fecha_fin: fin.toISOString(),
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || data.mensaje || 'No se pudo crear la reserva');
      }

      alert('¡Solicitud de reserva registrada exitosamente!');
      setSelected(null);
      await cargarDatos();
    } catch (err) {
      console.error('Error guardando reserva:', err);
      alert(err instanceof Error ? err.message : 'Error al reservar');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <header className="bg-gradient-to-br from-blue-600 to-blue-500 px-5 pb-8 pt-8 text-white">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-white/15 p-3">
            <CalendarDays className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Reservas</h1>
            <p className="text-sm text-blue-100">
              Salón social, canchas y amenidades
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[430px] space-y-4 px-4 pt-6">
        {loading && (
          <p className="text-center text-sm text-slate-500">
            Cargando amenidades...
          </p>
        )}

        {error && (
          <div className="rounded-xl bg-rose-50 p-4 text-sm text-rose-600">
            {error}
            <button
              onClick={() => { setLoading(true); cargarDatos(); }}
              className="mt-2 block font-semibold underline"
            >
              Reintentar
            </button>
          </div>
        )}

        {!loading && !error && amenities.length === 0 && (
          <p className="text-center text-sm text-slate-500">
            No hay amenidades disponibles para mostrar.
          </p>
        )}

        {!error && amenities.map((amenity) => {
          const Icon = getIcon(amenity.nombre_amenidad);
          const misReservas = reservas.filter(
            (r) => Number(r.id_amenidad) === Number(amenity.id_amenidad) &&
              ['PENDIENTE', 'CONFIRMADA'].includes(r.estado_reserva)
          );

          const habilitada = amenity.estado_administrativo
            ? ['ACTIVA', 'ACTIVO', 'DISPONIBLE'].includes(
                amenity.estado_administrativo.toUpperCase()
              )
            : true;

          return (
            <div
              key={amenity.id_amenidad}
              className="rounded-2xl bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-blue-50 p-3 text-blue-600">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">
                      {amenity.nombre_amenidad}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                      <Users className="h-3.5 w-3.5" />
                      {amenity.capacidad
                        ? `Hasta ${amenity.capacidad} personas`
                        : 'Capacidad no especificada'}
                    </p>
                  </div>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  habilitada
                    ? 'bg-emerald-50 text-emerald-600'
                    : 'bg-rose-50 text-rose-600'
                }`}>
                  {habilitada ? 'Disponible' : 'Inactiva'}
                </span>
              </div>

              {misReservas.length > 0 && (
                <div className="mt-3 rounded-xl bg-blue-50 p-3 text-xs text-blue-700">
                  <p className="font-semibold">Mis reservas:</p>
                  {misReservas.map((reserva) => (
                    <p key={reserva.id_reserva} className="mt-1">
                      {reserva.estado_reserva} —{' '}
                      {new Date(reserva.fecha_inicio).toLocaleString('es-GT')}
                    </p>
                  ))}
                </div>
              )}

              {selected === amenity.id_amenidad && habilitada && (
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-600">
                      Inicio de la reserva
                    </label>
                    <input
                      type="datetime-local"
                      value={fechaInicio}
                      onChange={(e) => setFechaInicio(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600">
                      Finalización
                    </label>
                    <input
                      type="datetime-local"
                      value={fechaFin}
                      onChange={(e) => setFechaFin(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900"
                    />
                  </div>
                </div>
              )}

              {habilitada && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    if (selected === amenity.id_amenidad) {
                      handleReserve(amenity.id_amenidad);
                    } else {
                      setSelected(amenity.id_amenidad);
                    }
                  }}
                  className="mt-3 w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving && selected === amenity.id_amenidad
                    ? 'Guardando...'
                    : selected === amenity.id_amenidad
                      ? 'Confirmar solicitud'
                      : 'Reservar'}
                </button>
              )}
              {selected === amenity.id_amenidad && (
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="mt-2 w-full py-2 text-sm text-slate-500"
                >
                  Cancelar
                </button>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
