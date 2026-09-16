import {
  Building2,
  Users,
  Wallet,
  TriangleAlert,
} from "lucide-react";

import { NexoriaMetricCard } from "@/components/ui";
import RecentActivity from "@/components/dashboard/RecentActivity";
import FinancialStatus from "@/components/dashboard/FinancialStatus";
import TodayReservations from "@/components/dashboard/TodayReservations";

export default function DashboardPage() {
  return (
    <div>
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          Buenos días, Administrador
        </h1>

        <p className="mt-2 text-slate-500">
          Este es el resumen de Residencial Los Pinos para hoy.
        </p>
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <NexoriaMetricCard
          title="Propiedades"
          value="120"
          description="116 propiedades ocupadas"
          icon={Building2}
        />

        <NexoriaMetricCard
          title="Residentes"
          value="347"
          description="12 registrados este mes"
          icon={Users}
        />

        <NexoriaMetricCard
          title="Ingresos del mes"
          value="Q 85,420"
          description="92% de cuotas recaudadas"
          icon={Wallet}
        />

        <NexoriaMetricCard
          title="Incidencias abiertas"
          value="7"
          description="3 requieren atención prioritaria"
          icon={TriangleAlert}
        />
      </div>
      <div className="mt-8">
        <RecentActivity />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <FinancialStatus />
        <TodayReservations />
      </div>
    </div>
    
  );
}