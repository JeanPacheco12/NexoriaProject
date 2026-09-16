import { LucideIcon } from "lucide-react";

interface NexoriaMetricCardProps {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
}

export default function NexoriaMetricCard({
  title,
  value,
  description,
  icon: Icon,
}: NexoriaMetricCardProps) {
  return (
    <div className="nexoria-card p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
            {value}
          </p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <Icon size={22} />
        </div>
      </div>

      <p className="mt-4 text-sm text-slate-500">
        {description}
      </p>
    </div>
  );
}