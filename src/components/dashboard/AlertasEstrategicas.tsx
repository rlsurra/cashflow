'use client';

import { Alerta } from '@/lib/calculations';

interface Props {
  alertas: Alerta[];
}

const iconByTipo = {
  danger: '!',
  warning: '!',
  info: 'i',
};

const styleByTipo = {
  danger: 'bg-red-50 border-red-200 text-red-800',
  warning: 'bg-amber-50 border-amber-200 text-amber-800',
  info: 'bg-blue-50 border-blue-200 text-blue-800',
};

const badgeByTipo = {
  danger: 'bg-red-500',
  warning: 'bg-amber-500',
  info: 'bg-blue-500',
};

export default function AlertasEstrategicas({ alertas }: Props) {
  if (alertas.length === 0) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-green-700 text-sm">
        Sin alertas activas
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {alertas.map((alerta, i) => (
        <div key={i} className={`border rounded-lg p-3 flex items-start gap-3 ${styleByTipo[alerta.tipo]}`}>
          <span className={`w-5 h-5 rounded-full ${badgeByTipo[alerta.tipo]} text-white text-xs flex items-center justify-center flex-shrink-0 mt-0.5`}>
            {iconByTipo[alerta.tipo]}
          </span>
          <div>
            <p className="text-sm font-medium">{alerta.mensaje}</p>
            {alerta.operacion && (
              <p className="text-xs mt-0.5 opacity-75">{alerta.operacion}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
