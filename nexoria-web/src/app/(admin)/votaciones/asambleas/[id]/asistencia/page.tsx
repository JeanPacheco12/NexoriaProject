
"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Check, Search, UserCheck, Users } from "lucide-react";
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
type Asamblea = {
  id_asamblea: number;
  titulo: string;
  estado: "PROGRAMADA" | "EN_CURSO" | "FINALIZADA" | "CANCELADA";
};
type PropiedadAPI = {
  id_apartamento: number;
  numero_identificador: string;
  torre_bloque: string | null;
  tipo_propiedad: string;
  residente: string;
  presente: boolean;
};
type Propiedad = {
  id: number;
  property: string;
  resident: string;
  present: boolean;
};
type AsistenciaRespuesta = {
  asamblea: Asamblea;
  propiedades: PropiedadAPI[];
  resumen: {
    convocadas: number;
    presentes: number;
    ausentes: number;
    participacion: number;
  };
};
function nombrePropiedad(item: PropiedadAPI) {
  const tipo = item.tipo_propiedad === "CASA" ? "Casa" : "Apartamento";
  const bloque = item.torre_bloque?.trim();
  const numero = item.numero_identificador;
  return `${tipo} ${bloque ? `${bloque}-` : ""}${numero}`;
}
export default function AssemblyAttendancePage() {
  const params = useParams();
  const id = String(params.id ?? "");
  const detailUrl = `/votaciones/asambleas/${encodeURIComponent(id)}`;
  const [search, setSearch] = useState("");
  const [assembly, setAssembly] = useState<Asamblea | null>(null);
  const [properties, setProperties] = useState<Propiedad[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [modified, setModified] = useState(false);
  const cargarAsistencia = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch(`${API_URL}/api/asambleas/${encodeURIComponent(id)}/asistencia`, {
        credentials: "include",
        cache: "no-store",
        signal,
      });
      const data: AsistenciaRespuesta & { error?: string } = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo consultar la asistencia.");
      if (!data.asamblea?.id_asamblea || !Array.isArray(data.propiedades)) {
        throw new Error("El servidor devolvió información de asistencia inválida.");
      }
      if (signal?.aborted) return;
      setAssembly(data.asamblea);
      setProperties(data.propiedades.map((item) => ({
        id: Number(item.id_apartamento),
        property: nombrePropiedad(item),
        resident: item.residente || "Sin residente asignado",
        present: Boolean(item.presente),
      })));
      setModified(false);
    } catch (loadError) {
      if (signal?.aborted) return;
      setAssembly(null);
      setProperties([]);
      setError(loadError instanceof Error ? loadError.message : "No se pudo cargar la asistencia.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [id]);
  useEffect(() => {
    const controller = new AbortController();
    void cargarAsistencia(controller.signal);
    return () => controller.abort();
  }, [cargarAsistencia]);
  const filteredProperties = useMemo(() => {
    const value = search.toLocaleLowerCase("es-GT").trim();
    if (!value) return properties;
    return properties.filter((item) =>
      item.property.toLocaleLowerCase("es-GT").includes(value) ||
      item.resident.toLocaleLowerCase("es-GT").includes(value)
    );
  }, [search, properties]);
  const total = properties.length;
  const present = properties.filter((item) => item.present).length;
  const absent = total - present;
  const participation = total > 0 ? Math.round((present / total) * 100) : 0;
  const canEdit = assembly?.estado === "EN_CURSO";
  function toggleAttendance(idPropiedad: number) {
    if (!canEdit || saving) return;
    setProperties((current) => current.map((item) =>
      item.id === idPropiedad ? { ...item, present: !item.present } : item
    ));
    setModified(true);
    setMessage("");
    setError("");
  }
  async function handleSave() {
    if (!assembly || !canEdit || saving || !modified) return;
    try {
      setSaving(true);
      setError("");
      setMessage("");
      const presentes = properties.filter((item) => item.present).map((item) => item.id);
      const response = await fetch(`${API_URL}/api/asambleas/${assembly.id_asamblea}/asistencia`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propiedades_presentes: presentes }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo guardar la asistencia.");
      setModified(false);
      setMessage(data.mensaje || "Asistencia guardada correctamente.");
      await cargarAsistencia();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "No se pudo guardar la asistencia.");
    } finally {
      setSaving(false);
    }
  }
  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-6xl rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          Cargando asistencia de la asamblea...
        </div>
      </main>
    );
  }
  if (!assembly) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-6xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <h1 className="text-xl font-semibold text-slate-900">Asamblea no encontrada</h1>
          <p role="alert" className="mt-2 text-sm text-slate-500">{error || "No fue posible consultar la asistencia."}</p>
          <Link href="/votaciones" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white">
            <ArrowLeft size={18} /> Volver a asambleas
          </Link>
        </div>
      </main>
    );
  }
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Encabezado */}
        <div className="flex items-start gap-4">
          <Link href={detailUrl} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              {canEdit ? "Registrar asistencia" : "Consultar asistencia"}
            </h1>
            <p className="mt-1 text-sm text-slate-500">{assembly.titulo}</p>
          </div>
        </div>
        {!canEdit && (
          <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
            {assembly.estado === "PROGRAMADA"
              ? "La asistencia estará disponible cuando la asamblea esté en curso."
              : assembly.estado === "FINALIZADA"
                ? "Esta asamblea ha finalizado. La asistencia puede consultarse, pero no modificarse."
                : "La asamblea está cancelada. La asistencia es de solo lectura."}
          </div>
        )}
        {/* Resumen */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard label="Convocadas" value={total} icon={<Users size={20} />} />
          <SummaryCard label="Presentes" value={present} icon={<UserCheck size={20} />} />
          <SummaryCard label="Ausentes" value={absent} icon={<Users size={20} />} />
          <SummaryCard label="Participación" value={`${participation}%`} icon={<Check size={20} />} />
        </section>
        {/* Barra de participación */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-slate-500">Propiedades representadas</span>
            <span className="font-medium text-slate-700">{present} de {total}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-slate-700 transition-all" style={{ width: `${participation}%` }} />
          </div>
        </section>
        {/* Búsqueda */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="relative">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="Buscar por propiedad o residente..." value={search} onChange={(event) => setSearch(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400" />
          </div>
        </section>
        {/* Propiedades */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Propiedades convocadas</h2>
            <span className="text-sm text-slate-500">
              {filteredProperties.length} resultado{filteredProperties.length !== 1 ? "s" : ""}
            </span>
          </div>
          {filteredProperties.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <Search size={32} className="mx-auto mb-3 text-slate-300" />
              <p className="font-medium text-slate-700">
                {properties.length === 0 ? "No hay propiedades registradas" : "No encontramos propiedades"}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {properties.length === 0
                  ? "Este condominio todavía no tiene propiedades para registrar asistencia."
                  : "Intenta buscar con otro número de propiedad o nombre."}
              </p>
            </div>
          ) : filteredProperties.map((item) => (
            <div key={item.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.present ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                  {item.present ? <UserCheck size={20} /> : <Users size={20} />}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-slate-900">{item.property}</h3>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${item.present ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                      {item.present ? "Presente" : "Ausente"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{item.resident}</p>
                </div>
              </div>
              {canEdit && (
                <button type="button" onClick={() => toggleAttendance(item.id)} disabled={saving} className={`rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:opacity-50 ${item.present ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50" : "bg-slate-900 text-white hover:bg-slate-800"}`}>
                  {item.present ? "Marcar ausente" : "Marcar presente"}
                </button>
              )}
            </div>
          ))}
        </section>
        {/* Acciones */}
        {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
        {message && <div role="status" className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">{message}</div>}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link href={detailUrl} className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50">
            {canEdit ? "Cancelar" : "Volver al detalle"}
          </Link>
          {canEdit && (
            <button type="button" onClick={() => void handleSave()} disabled={saving || !modified} className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50">
              <Check size={17} /> {saving ? "Guardando..." : "Guardar asistencia"}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
function SummaryCard({ label, value, icon }: { label: string; value: string | number; icon: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">{icon}</div>
      <p className="mt-4 text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}
