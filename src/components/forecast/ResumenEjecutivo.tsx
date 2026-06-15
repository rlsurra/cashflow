'use client';

import { ResumenPeriodo, Moneda } from '@/lib/types';
import { formatMoney } from '@/lib/calculations';

interface Props {
  resumen: ResumenPeriodo[];
  moneda: Moneda;
}

export default function ResumenEjecutivo({ resumen, moneda }: Props) {
  return (
    <div className="bg-white rounded-lg shadow-sm border p-4">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">
        Resumen Ejecutivo ({moneda})
      </h3>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-slate-50">
            <th className="text-left p-2 font-medium text-slate-600">Periodo</th>
            <th className="text-right p-2 font-medium text-slate-600">Bruto</th>
            <th className="text-right p-2 font-medium text-slate-600">Ponderado</th>
            <th className="text-right p-2 font-medium text-slate-600">Egresos</th>
            <th className="text-right p-2 font-medium text-slate-600">Neto</th>
          </tr>
        </thead>
        <tbody>
          {resumen.map((r) => (
            <tr key={r.periodo} className="border-b">
              <td className="p-2 font-medium">{r.periodo}</td>
              <td className="p-2 text-right font-mono">{formatMoney(r.bruto, moneda)}</td>
              <td className="p-2 text-right font-mono">{formatMoney(r.ponderado, moneda)}</td>
              <td className="p-2 text-right font-mono text-red-600">-{formatMoney(r.egresos, moneda)}</td>
              <td className={`p-2 text-right font-mono font-semibold ${r.neto >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {r.neto >= 0 ? '' : '-'}{formatMoney(Math.abs(r.neto), moneda)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
