'use client';

import { EgresoFijo, Moneda } from '@/lib/types';
import { formatMoney, calcularEgresosMensuales } from '@/lib/calculations';

interface Props {
  egresos: EgresoFijo[];
  moneda: Moneda;
}

export default function EgresosTable({ egresos, moneda }: Props) {
  const filtered = egresos.filter((e) => e.moneda === moneda);
  const total = calcularEgresosMensuales(egresos, moneda);

  return (
    <div className="bg-white rounded-lg shadow-sm border p-4">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">
        Egresos Fijos ({moneda})
      </h3>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-slate-50">
            <th className="text-left p-2 font-medium text-slate-600">Concepto</th>
            <th className="text-left p-2 font-medium text-slate-600">Categoria</th>
            <th className="text-right p-2 font-medium text-slate-600">Monto</th>
            <th className="text-left p-2 font-medium text-slate-600">Frecuencia</th>
            <th className="text-right p-2 font-medium text-slate-600">Mensual equiv.</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((e) => {
            let mensualEquiv = e.monto;
            switch (e.frecuencia) {
              case 'bimestral': mensualEquiv = e.monto / 2; break;
              case 'trimestral': mensualEquiv = e.monto / 3; break;
              case 'anual': mensualEquiv = e.monto / 12; break;
            }
            return (
              <tr key={e.id} className="border-b">
                <td className="p-2">{e.concepto}</td>
                <td className="p-2 text-slate-500">{e.categoria}</td>
                <td className="p-2 text-right font-mono">{formatMoney(e.monto, moneda)}</td>
                <td className="p-2 capitalize text-slate-500">{e.frecuencia}</td>
                <td className="p-2 text-right font-mono">{formatMoney(mensualEquiv, moneda)}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="border-t-2 font-semibold">
            <td colSpan={4} className="p-2">Total mensual</td>
            <td className="p-2 text-right font-mono text-red-600">{formatMoney(total, moneda)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
