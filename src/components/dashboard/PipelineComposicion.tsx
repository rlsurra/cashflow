'use client';

import { Operacion, TipoOperacion } from '@/lib/types';
import { LABEL_TIPO, COLOR_TIPO } from '@/lib/constants';

interface Props {
  operaciones: Operacion[];
}

export default function PipelineComposicion({ operaciones }: Props) {
  const tipos: TipoOperacion[] = ['venta', 'alquiler', 'renovacion', 'temporario'];

  const totales = tipos.map((tipo) => {
    const ops = operaciones.filter((o) => o.tipo === tipo);
    return {
      tipo,
      count: ops.length,
      ponderado: ops.reduce((sum, o) => sum + o.ingreso_ponderado, 0),
    };
  });

  const totalPonderado = totales.reduce((sum, t) => sum + t.ponderado, 0);

  return (
    <div className="space-y-3">
      {totales.map((t) => {
        const pct = totalPonderado > 0 ? (t.ponderado / totalPonderado) * 100 : 0;
        return (
          <div key={t.tipo}>
            <div className="flex justify-between text-sm mb-1">
              <span className="font-medium">{LABEL_TIPO[t.tipo]}</span>
              <span className="text-slate-500">{t.count} ops - {pct.toFixed(0)}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5">
              <div
                className="h-2.5 rounded-full transition-all"
                style={{ width: `${pct}%`, backgroundColor: COLOR_TIPO[t.tipo] }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
