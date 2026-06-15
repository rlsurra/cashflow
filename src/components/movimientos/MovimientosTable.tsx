'use client';

import { useOperaciones } from '@/hooks/useOperaciones';
import { formatMoney, calcularDesvioMonto, calcularDesvioTiming } from '@/lib/calculations';

export default function MovimientosTable() {
  const { movimientos, operaciones } = useOperaciones();

  const ingresos = movimientos.filter((m) => m.tipo === 'ingreso');
  const egresosReales = movimientos.filter((m) => m.tipo === 'egreso');

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">Cobros Registrados</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-slate-50">
                <th className="text-left p-2 font-medium text-slate-600">ID</th>
                <th className="text-left p-2 font-medium text-slate-600">Operacion</th>
                <th className="text-left p-2 font-medium text-slate-600">Fecha Real</th>
                <th className="text-right p-2 font-medium text-slate-600">Monto Real</th>
                <th className="text-right p-2 font-medium text-slate-600">Proyectado</th>
                <th className="text-right p-2 font-medium text-slate-600">Desvio $</th>
                <th className="text-right p-2 font-medium text-slate-600">Desvio %</th>
                <th className="text-right p-2 font-medium text-slate-600">Desvio Timing</th>
                <th className="text-left p-2 font-medium text-slate-600">Caja</th>
              </tr>
            </thead>
            <tbody>
              {ingresos.map((mov) => {
                const op = mov.id_operacion
                  ? operaciones.find((o) => o.id_operacion === mov.id_operacion)
                  : null;
                const desvioMonto = op ? calcularDesvioMonto(mov.monto, op.comision_monto) : null;
                const desvioTiming = op ? calcularDesvioTiming(mov.fecha_real, op.fecha_estimada_cobro) : null;

                return (
                  <tr key={mov.id_movimiento} className="border-b hover:bg-slate-50">
                    <td className="p-2 font-mono text-xs text-slate-500">{mov.id_movimiento}</td>
                    <td className="p-2 text-xs">
                      {op ? `${op.id_operacion} - ${op.propiedad.substring(0, 30)}...` : '-'}
                    </td>
                    <td className="p-2">
                      {new Date(mov.fecha_real).toLocaleDateString('es-AR')}
                    </td>
                    <td className="p-2 text-right font-mono">{formatMoney(mov.monto, mov.moneda)}</td>
                    <td className="p-2 text-right font-mono text-slate-500">
                      {op ? formatMoney(op.comision_monto, op.moneda) : '-'}
                    </td>
                    <td className={`p-2 text-right font-mono ${desvioMonto && desvioMonto.absoluto >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {desvioMonto ? formatMoney(desvioMonto.absoluto, mov.moneda) : '-'}
                    </td>
                    <td className={`p-2 text-right ${desvioMonto && desvioMonto.porcentaje >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {desvioMonto ? `${desvioMonto.porcentaje >= 0 ? '+' : ''}${desvioMonto.porcentaje.toFixed(1)}%` : '-'}
                    </td>
                    <td className={`p-2 text-right ${desvioTiming !== null ? (desvioTiming <= 0 ? 'text-green-600' : 'text-amber-600') : ''}`}>
                      {desvioTiming !== null ? `${desvioTiming > 0 ? '+' : ''}${desvioTiming} dias` : '-'}
                    </td>
                    <td className="p-2 text-sm text-slate-600">{mov.caja_destino}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border p-4">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">Egresos Reales</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-slate-50">
              <th className="text-left p-2 font-medium text-slate-600">Fecha</th>
              <th className="text-left p-2 font-medium text-slate-600">Concepto</th>
              <th className="text-right p-2 font-medium text-slate-600">Monto</th>
              <th className="text-left p-2 font-medium text-slate-600">Facturado</th>
            </tr>
          </thead>
          <tbody>
            {egresosReales.map((mov) => (
              <tr key={mov.id_movimiento} className="border-b">
                <td className="p-2">{new Date(mov.fecha_real).toLocaleDateString('es-AR')}</td>
                <td className="p-2">{mov.observaciones}</td>
                <td className="p-2 text-right font-mono text-red-600">-{formatMoney(mov.monto, mov.moneda)}</td>
                <td className="p-2">
                  <span className={`text-xs px-2 py-0.5 rounded ${mov.facturado ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                    {mov.facturado ? 'Si' : 'No'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
