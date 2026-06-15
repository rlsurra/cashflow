import { EstadoOperacion } from '@/lib/types';
import { LABEL_ESTADO, COLOR_ESTADO } from '@/lib/constants';

export default function EstadoBadge({ estado }: { estado: EstadoOperacion }) {
  const color = COLOR_ESTADO[estado] || '#94a3b8';

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium text-white"
      style={{ backgroundColor: color }}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
      {LABEL_ESTADO[estado]}
    </span>
  );
}
