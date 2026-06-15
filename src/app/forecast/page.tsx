'use client';

import { useState } from 'react';
import { useOperaciones } from '@/hooks/useOperaciones';
import { agruparPorMes, calcularResumen306090, formatMoney } from '@/lib/calculations';
import { LABEL_TIPO } from '@/lib/constants';
import { Moneda } from '@/lib/types';
import ForecastChart from '@/components/forecast/ForecastChart';
import ResumenEjecutivo from '@/components/forecast/ResumenEjecutivo';
import EgresosTable from '@/components/forecast/EgresosTable';
import EstadoBadge from '@/components/pipeline/EstadoBadge';

export default function ForecastPage() {
  const { operaciones, egresos } = useOperaciones();
  const [moneda, setMoneda] = useState<Moneda>('ARS');

  const forecastData = agruparPorMes(operaciones, moneda);
  const resumen = calcularResumen306090(operaciones, egresos, moneda);

  const opsConFecha = operaciones
    .filter((op) => op.moneda === moneda && op.fecha_estimada_cobro)
    .sort((a, b) => a.fecha_estimada_cobro!.localeCompare(b.fecha_estimada_cobro!));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Proyeccion de Cash Flow</h1>
          <p className="text-sm text-slate-500 mt-1">Ingresos ponderados por probabilidad y egresos fijos</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setMoneda('ARS')}
            className={`px-4 py-2 text-sm rounded-lg transition-colors ${
              moneda === 'ARS' ? 'bg-blue-600 text-white' : 'bg-white border text-slate-600 hover:bg-slate-50'
            }`}
          >
            ARS
          </button>
          <button
            onClick={() => setMoneda('USD')}
            className={`px-4 py-2 text-sm rounded-lg transition-colors ${
              moneda === 'USD' ? 'bg-blue-600 text-white' : 'bg-white border text-slate-600 hover:bg-slate-50'
            }`}
          >
            USD
          </button>
        </div>
      </div>

      <div className="space-y-6">
        <ForecastChart data={forecastData} moneda={moneda} />

        <ResumenEjecutivo resumen={resumen} moneda={moneda} />

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">
            Detalle de Operaciones ({moneda})
          </h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-slate-50">
                <th className="text-left p-2 font-medium text-slate-600">Fecha Est.</th>
                <th className="text-left p-2 font-medium text-slate-600">Tipo</th>
                <th className="text-left p-2 font-medium text-slate-600">Propiedad</th>
                <th className="text-left p-2 font-medium text-slate-600">Estado</th>
                <th className="text-right p-2 font-medium text-slate-600">Comision</th>
                <th className="text-right p-2 font-medium text-slate-600">Prob.</th>
                <th className="text-right p-2 font-medium text-slate-600">Ponderado</th>
              </tr>
            </thead>
            <tbody>
              {opsConFecha.map((op) => (
                <tr key={op.id_operacion} className="border-b">
                  <td className="p-2">
                    {new Date(op.fecha_estimada_cobro!).toLocaleDateString('es-AR', { day: '2-digit', month: 'short' })}
                  </td>
                  <td className="p-2 text-xs uppercase tracking-wide text-slate-500">{LABEL_TIPO[op.tipo]}</td>
                  <td className="p-2 max-w-[200px] truncate">{op.propiedad}</td>
                  <td className="p-2"><EstadoBadge estado={op.estado} /></td>
                  <td className="p-2 text-right font-mono">{formatMoney(op.comision_monto, op.moneda)}</td>
                  <td className="p-2 text-right">{op.probabilidad}%</td>
                  <td className="p-2 text-right font-mono font-medium">{formatMoney(op.ingreso_ponderado, op.moneda)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <EgresosTable egresos={egresos} moneda={moneda} />
      </div>
    </div>
  );
}
