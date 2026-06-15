'use client';

import { useState } from 'react';
import { Operacion, TipoOperacion, Moneda } from '@/lib/types';
import { LABEL_TIPO, ESTADOS_POR_TIPO } from '@/lib/constants';
import { formatMoney } from '@/lib/calculations';
import { useOperaciones } from '@/hooks/useOperaciones';
import EstadoBadge from './EstadoBadge';

type SortField = 'fecha_estimada_cobro' | 'ingreso_ponderado' | 'propiedad';
type SortDir = 'asc' | 'desc';

export default function OperacionesTable() {
  const { operaciones, avanzarEstado } = useOperaciones();
  const [filtroTipo, setFiltroTipo] = useState<TipoOperacion | 'todos'>('todos');
  const [filtroEstado, setFiltroEstado] = useState<string>('todos');
  const [filtroMoneda, setFiltroMoneda] = useState<Moneda | 'todas'>('todas');
  const [sortField, setSortField] = useState<SortField>('fecha_estimada_cobro');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const filtered = operaciones
    .filter((op) => filtroTipo === 'todos' || op.tipo === filtroTipo)
    .filter((op) => filtroEstado === 'todos' || op.estado === filtroEstado)
    .filter((op) => filtroMoneda === 'todas' || op.moneda === filtroMoneda);

  const sorted = [...filtered].sort((a, b) => {
    const dir = sortDir === 'asc' ? 1 : -1;
    if (sortField === 'fecha_estimada_cobro') {
      const fa = a.fecha_estimada_cobro || '9999-12-31';
      const fb = b.fecha_estimada_cobro || '9999-12-31';
      return fa.localeCompare(fb) * dir;
    }
    if (sortField === 'ingreso_ponderado') {
      return (a.ingreso_ponderado - b.ingreso_ponderado) * dir;
    }
    return a.propiedad.localeCompare(b.propiedad) * dir;
  });

  const canAdvance = (op: Operacion) => {
    const estados = ESTADOS_POR_TIPO[op.tipo];
    return estados.indexOf(op.estado) < estados.length - 1;
  };

  const estadosDisponibles = filtroTipo !== 'todos' ? ESTADOS_POR_TIPO[filtroTipo] : [];

  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-4">
        <select
          value={filtroTipo}
          onChange={(e) => { setFiltroTipo(e.target.value as TipoOperacion | 'todos'); setFiltroEstado('todos'); }}
          className="border rounded-md px-3 py-1.5 text-sm"
        >
          <option value="todos">Todos los tipos</option>
          {(['venta', 'alquiler', 'renovacion', 'temporario'] as TipoOperacion[]).map((t) => (
            <option key={t} value={t}>{LABEL_TIPO[t]}</option>
          ))}
        </select>

        {filtroTipo !== 'todos' && (
          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className="border rounded-md px-3 py-1.5 text-sm"
          >
            <option value="todos">Todos los estados</option>
            {estadosDisponibles.map((est) => (
              <option key={est} value={est}>{est.replace(/_/g, ' ')}</option>
            ))}
          </select>
        )}

        <select
          value={filtroMoneda}
          onChange={(e) => setFiltroMoneda(e.target.value as Moneda | 'todas')}
          className="border rounded-md px-3 py-1.5 text-sm"
        >
          <option value="todas">Todas las monedas</option>
          <option value="USD">USD</option>
          <option value="ARS">ARS</option>
        </select>

        <span className="text-sm text-slate-500 self-center ml-auto">
          {sorted.length} operacion{sorted.length !== 1 ? 'es' : ''}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-slate-50">
              <th className="text-left p-3 font-medium text-slate-600">ID</th>
              <th className="text-left p-3 font-medium text-slate-600">Tipo</th>
              <th
                className="text-left p-3 font-medium text-slate-600 cursor-pointer hover:text-slate-800"
                onClick={() => toggleSort('propiedad')}
              >
                Propiedad {sortField === 'propiedad' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
              </th>
              <th className="text-left p-3 font-medium text-slate-600">Estado</th>
              <th className="text-right p-3 font-medium text-slate-600">Comision</th>
              <th className="text-right p-3 font-medium text-slate-600">Prob.</th>
              <th
                className="text-right p-3 font-medium text-slate-600 cursor-pointer hover:text-slate-800"
                onClick={() => toggleSort('ingreso_ponderado')}
              >
                Ponderado {sortField === 'ingreso_ponderado' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
              </th>
              <th
                className="text-left p-3 font-medium text-slate-600 cursor-pointer hover:text-slate-800"
                onClick={() => toggleSort('fecha_estimada_cobro')}
              >
                Fecha Est. {sortField === 'fecha_estimada_cobro' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
              </th>
              <th className="text-left p-3 font-medium text-slate-600">Responsable</th>
              <th className="text-center p-3 font-medium text-slate-600">Accion</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((op) => (
              <tr key={op.id_operacion} className="border-b hover:bg-slate-50 transition-colors">
                <td className="p-3 font-mono text-xs text-slate-500">{op.id_operacion}</td>
                <td className="p-3">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    {LABEL_TIPO[op.tipo]}
                  </span>
                </td>
                <td className="p-3 font-medium text-slate-800 max-w-[200px] truncate">{op.propiedad}</td>
                <td className="p-3"><EstadoBadge estado={op.estado} /></td>
                <td className="p-3 text-right font-mono">{formatMoney(op.comision_monto, op.moneda)}</td>
                <td className="p-3 text-right">{op.probabilidad}%</td>
                <td className="p-3 text-right font-mono font-medium">{formatMoney(op.ingreso_ponderado, op.moneda)}</td>
                <td className="p-3 text-sm">
                  {op.fecha_estimada_cobro ? (
                    new Date(op.fecha_estimada_cobro).toLocaleDateString('es-AR', { day: '2-digit', month: 'short' })
                  ) : (
                    <span className="text-amber-500 text-xs">Sin fecha</span>
                  )}
                </td>
                <td className="p-3 text-sm text-slate-600">{op.responsable}</td>
                <td className="p-3 text-center">
                  {canAdvance(op) && (
                    <button
                      onClick={() => avanzarEstado(op.id_operacion)}
                      className="text-xs px-2.5 py-1 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition-colors"
                    >
                      Avanzar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
