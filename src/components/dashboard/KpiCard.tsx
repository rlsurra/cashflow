interface Props {
  label: string;
  value: string;
  subtitle?: string;
  color?: 'default' | 'green' | 'red' | 'amber';
}

const colorClasses = {
  default: 'text-slate-800',
  green: 'text-green-600',
  red: 'text-red-600',
  amber: 'text-amber-600',
};

export default function KpiCard({ label, value, subtitle, color = 'default' }: Props) {
  return (
    <div className="bg-white rounded-lg shadow-sm border p-4">
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
      <p className={`text-xl font-bold mt-1 ${colorClasses[color]}`}>{value}</p>
      {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
    </div>
  );
}
