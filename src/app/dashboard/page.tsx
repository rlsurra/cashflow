'use client';

import { useOperaciones } from '@/hooks/useOperaciones';
import {
  calcularResumen306090,
  calcularEgresosMensuales,
  calcularRunway,
  calcularForecastAccuracy,
  calcularDelayPromedio,
  calcularPctSinFecha,
  calcularConcentracion,
  generarAlertas,
  formatMoney,
} from '@/lib/calculations';
import { LABEL_ESTADO } from '@/lib/constants';
import KpiCard from '@/components/dashboard/KpiCard';
import AlertasEstrategicas from '@/components/dashboard/AlertasEstrategicas';
import PipelineComposicion from '@/components/dashboard/PipelineComposicion';

export default function DashboardPage() {
  const { operaciones, movimientos, egresos, cajaARS, cajaUSD } = useOperaciones();

  const resumenARS = calcularResumen306090(operaciones, egresos, 'ARS');
  const resumenUSD = calcularResumen306090(operaciones, egresos, 'USD');
  const egresosMensualesARS = calcularEgresosMensuales(egresos, 'ARS');

  const runwayARS = calcularRunway(cajaARS, egresosMensualesARS);
  const forecastAccuracy = calcularForecastAccuracy(movimientos, operaciones);
  const delayPromedio = calcularDelayPromedio(movimientos, operaciones);
  const pctSinFecha = calcularPctSinFecha(operaciones);
  const concentracion = calcularConcentracion(operaciones);
  const alertas = generarAlertas(operaciones);

  const estadosConteo: Record<string, number> = {};
  operaciones.forEach((op) => {
    estadosConteo[op.estado] = (estadosConteo[op.estado] || 0) + 1;
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Dashboard de Direccion</h1>
        <p className="text-sm text-slate-500 mt-1">Vision ejecutiva del estado financiero y operativo</p>
      </div>

      {/* Fila 1: Foto financiera */}
      <div className="grid grid-cols-5 gap-4 mb-6">
        <KpiCard label="Caja ARS" value={formatMoney(cajaARS, 'ARS')} />
        <KpiCard label="Caja USD" value={formatMoney(cajaUSD, 'USD')} />
        <KpiCard
          label="Forecast 30d ARS"
          value={formatMoney(resumenARS[0].ponderado, 'ARS')}
          subtitle="Ingresos ponderados"
        />
        <KpiCard
          label="Neto 30d ARS"
          value={formatMoney(resumenARS[0].neto, 'ARS')}
          color={resumenARS[0].neto >= 0 ? 'green' : 'red'}
          subtitle="Ponderado - Egresos"
        />
        <KpiCard
          label="Runway ARS"
          value={`${runwayARS.toFixed(1)} meses`}
          color={runwayARS >= 3 ? 'green' : runwayARS >= 1.5 ? 'amber' : 'red'}
          subtitle="Caja / Egresos mensuales"
        />
      </div>

      {/* Fila 2: Forecast temporal */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Forecast ARS - 30/60/90</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left p-1.5 text-slate-500 text-xs">Periodo</th>
                <th className="text-right p-1.5 text-slate-500 text-xs">Ponderado</th>
                <th className="text-right p-1.5 text-slate-500 text-xs">Egresos</th>
                <th className="text-right p-1.5 text-slate-500 text-xs">Neto</th>
              </tr>
            </thead>
            <tbody>
              {resumenARS.map((r) => (
                <tr key={r.periodo} className="border-b">
                  <td className="p-1.5 font-medium">{r.periodo}</td>
                  <td className="p-1.5 text-right font-mono text-xs">{formatMoney(r.ponderado, 'ARS')}</td>
                  <td className="p-1.5 text-right font-mono text-xs text-red-600">-{formatMoney(r.egresos, 'ARS')}</td>
                  <td className={`p-1.5 text-right font-mono text-xs font-semibold ${r.neto >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatMoney(r.neto, 'ARS')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Forecast USD - 30/60/90</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left p-1.5 text-slate-500 text-xs">Periodo</th>
                <th className="text-right p-1.5 text-slate-500 text-xs">Ponderado</th>
                <th className="text-right p-1.5 text-slate-500 text-xs">Egresos</th>
                <th className="text-right p-1.5 text-slate-500 text-xs">Neto</th>
              </tr>
            </thead>
            <tbody>
              {resumenUSD.map((r) => (
                <tr key={r.periodo} className="border-b">
                  <td className="p-1.5 font-medium">{r.periodo}</td>
                  <td className="p-1.5 text-right font-mono text-xs">{formatMoney(r.ponderado, 'USD')}</td>
                  <td className="p-1.5 text-right font-mono text-xs text-red-600">-{formatMoney(r.egresos, 'USD')}</td>
                  <td className={`p-1.5 text-right font-mono text-xs font-semibold ${r.neto >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatMoney(r.neto, 'USD')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Fila 3: Composicion pipeline */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Composicion del Pipeline</h3>
          <PipelineComposicion operaciones={operaciones} />
        </div>

        {/* Fila 4: Pipeline operativo */}
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Pipeline Operativo</h3>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(estadosConteo)
              .sort(([, a], [, b]) => b - a)
              .map(([estado, count]) => (
                <div key={estado} className="flex items-center justify-between bg-slate-50 rounded px-3 py-2">
                  <span className="text-xs text-slate-600">
                    {LABEL_ESTADO[estado as keyof typeof LABEL_ESTADO] || estado}
                  </span>
                  <span className="text-sm font-bold text-slate-800">{count}</span>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Fila 5: KPIs de calidad */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <KpiCard
          label="Forecast Accuracy"
          value={`${forecastAccuracy.toFixed(0)}%`}
          color={forecastAccuracy >= 80 ? 'green' : forecastAccuracy >= 60 ? 'amber' : 'red'}
          subtitle="Precision monto real vs proyectado"
        />
        <KpiCard
          label="Delay Promedio"
          value={`${delayPromedio >= 0 ? '+' : ''}${delayPromedio.toFixed(0)} dias`}
          color={Math.abs(delayPromedio) <= 5 ? 'green' : Math.abs(delayPromedio) <= 15 ? 'amber' : 'red'}
          subtitle="Cobro real vs fecha estimada"
        />
        <KpiCard
          label="Sin Fecha Estimada"
          value={`${pctSinFecha.toFixed(0)}%`}
          color={pctSinFecha <= 10 ? 'green' : pctSinFecha <= 25 ? 'amber' : 'red'}
          subtitle="Operaciones activas sin fecha"
        />
        <KpiCard
          label="Concentracion Max"
          value={`${concentracion.maxPct.toFixed(0)}%`}
          color={concentracion.maxPct <= 25 ? 'green' : concentracion.maxPct <= 35 ? 'amber' : 'red'}
          subtitle={concentracion.propiedad.substring(0, 30)}
        />
      </div>

      {/* Fila 6: Alertas estrategicas */}
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <h3 className="text-sm font-semibold text-slate-700 mb-3">
          Alertas Estrategicas
          {alertas.length > 0 && (
            <span className="ml-2 px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-xs">{alertas.length}</span>
          )}
        </h3>
        <AlertasEstrategicas alertas={alertas} />
      </div>
    </div>
  );
}
