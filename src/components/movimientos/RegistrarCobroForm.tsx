'use client';

import { useState } from 'react';
import { Moneda } from '@/lib/types';
import { useOperaciones } from '@/hooks/useOperaciones';

interface Props {
  onClose: () => void;
}

export default function RegistrarCobroForm({ onClose }: Props) {
  const { operaciones, agregarMovimiento } = useOperaciones();
  const [idOperacion, setIdOperacion] = useState('');
  const [fechaReal, setFechaReal] = useState('');
  const [monto, setMonto] = useState('');
  const [moneda, setMoneda] = useState<Moneda>('ARS');
  const [cajaDestino, setCajaDestino] = useState('Cuenta ARS');
  const [facturado, setFacturado] = useState(false);
  const [observaciones, setObservaciones] = useState('');

  const opSeleccionada = operaciones.find((o) => o.id_operacion === idOperacion);

  const handleOperacionChange = (id: string) => {
    setIdOperacion(id);
    const op = operaciones.find((o) => o.id_operacion === id);
    if (op) {
      setMonto(op.comision_monto.toString());
      setMoneda(op.moneda);
      setCajaDestino(op.moneda === 'USD' ? 'Cuenta USD' : 'Cuenta ARS');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    agregarMovimiento({
      id_operacion: idOperacion || null,
      tipo: 'ingreso',
      fecha_real: fechaReal,
      monto: parseFloat(monto),
      moneda,
      caja_destino: cajaDestino,
      facturado,
      observaciones,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Registrar Cobro</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Operacion vinculada</label>
            <select
              value={idOperacion}
              onChange={(e) => handleOperacionChange(e.target.value)}
              className="w-full border rounded-md px-3 py-2 text-sm"
            >
              <option value="">Sin vincular</option>
              {operaciones.map((op) => (
                <option key={op.id_operacion} value={op.id_operacion}>
                  {op.id_operacion} - {op.propiedad.substring(0, 40)}
                </option>
              ))}
            </select>
            {opSeleccionada && (
              <p className="text-xs text-slate-500 mt-1">
                Comision proyectada: {opSeleccionada.moneda === 'USD' ? 'US$ ' : '$ '}
                {opSeleccionada.comision_monto.toLocaleString('es-AR')}
              </p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Fecha cobro</label>
              <input
                type="date"
                value={fechaReal}
                onChange={(e) => setFechaReal(e.target.value)}
                required
                className="w-full border rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Monto</label>
              <input
                type="number"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                required
                className="w-full border rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Moneda</label>
              <select
                value={moneda}
                onChange={(e) => setMoneda(e.target.value as Moneda)}
                className="w-full border rounded-md px-3 py-2 text-sm"
              >
                <option value="ARS">ARS</option>
                <option value="USD">USD</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Caja destino</label>
              <select
                value={cajaDestino}
                onChange={(e) => setCajaDestino(e.target.value)}
                className="w-full border rounded-md px-3 py-2 text-sm"
              >
                <option>Cuenta ARS</option>
                <option>Cuenta USD</option>
                <option>Efectivo</option>
              </select>
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={facturado}
                  onChange={(e) => setFacturado(e.target.checked)}
                  className="rounded"
                />
                Facturado
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Observaciones</label>
            <textarea
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              className="w-full border rounded-md px-3 py-2 text-sm"
              rows={2}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800">
              Cancelar
            </button>
            <button type="submit" className="px-4 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700">
              Registrar Cobro
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
