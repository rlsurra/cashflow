'use client';

import { useState } from 'react';
import { TipoOperacion, Moneda, EstadoOperacion } from '@/lib/types';
import { ESTADOS_POR_TIPO, LABEL_ESTADO, LABEL_TIPO, COMISION_DEFAULT } from '@/lib/constants';
import { useOperaciones } from '@/hooks/useOperaciones';

interface Props {
  onClose: () => void;
}

export default function OperacionForm({ onClose }: Props) {
  const { agregarOperacion } = useOperaciones();
  const [tipo, setTipo] = useState<TipoOperacion>('venta');
  const [propiedad, setPropiedad] = useState('');
  const [precio, setPrecio] = useState('');
  const [moneda, setMoneda] = useState<Moneda>('USD');
  const [comisionPct, setComisionPct] = useState(COMISION_DEFAULT.venta.toString());
  const [estado, setEstado] = useState<EstadoOperacion>(ESTADOS_POR_TIPO.venta[0]);
  const [fechaEstimada, setFechaEstimada] = useState('');
  const [responsable, setResponsable] = useState('');
  const [observaciones, setObservaciones] = useState('');

  const handleTipoChange = (nuevoTipo: TipoOperacion) => {
    setTipo(nuevoTipo);
    setEstado(ESTADOS_POR_TIPO[nuevoTipo][0]);
    setComisionPct(COMISION_DEFAULT[nuevoTipo].toString());
    if (nuevoTipo === 'venta') setMoneda('USD');
    else if (nuevoTipo === 'alquiler' || nuevoTipo === 'renovacion') setMoneda('ARS');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const precioNum = parseFloat(precio);
    const comPct = parseFloat(comisionPct);
    const comMonto = tipo === 'venta' ? precioNum * (comPct / 100) : precioNum * (comPct / 100);

    agregarOperacion({
      tipo,
      propiedad,
      precio: precioNum,
      moneda,
      comision_pct: comPct,
      comision_monto: comMonto,
      estado,
      fecha_estimada_cobro: fechaEstimada || null,
      responsable,
      observaciones,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Nueva Operacion</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tipo</label>
              <select
                value={tipo}
                onChange={(e) => handleTipoChange(e.target.value as TipoOperacion)}
                className="w-full border rounded-md px-3 py-2 text-sm"
              >
                {(['venta', 'alquiler', 'renovacion', 'temporario'] as TipoOperacion[]).map((t) => (
                  <option key={t} value={t}>{LABEL_TIPO[t]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Estado</label>
              <select
                value={estado}
                onChange={(e) => setEstado(e.target.value as EstadoOperacion)}
                className="w-full border rounded-md px-3 py-2 text-sm"
              >
                {ESTADOS_POR_TIPO[tipo].map((est) => (
                  <option key={est} value={est}>{LABEL_ESTADO[est]}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Propiedad</label>
            <input
              type="text"
              value={propiedad}
              onChange={(e) => setPropiedad(e.target.value)}
              required
              className="w-full border rounded-md px-3 py-2 text-sm"
              placeholder="Ej: Depto 3 amb - Palermo, Soler 4200"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Precio</label>
              <input
                type="number"
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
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
                <option value="USD">USD</option>
                <option value="ARS">ARS</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Comision %</label>
              <input
                type="number"
                value={comisionPct}
                onChange={(e) => setComisionPct(e.target.value)}
                className="w-full border rounded-md px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Fecha estimada cobro</label>
              <input
                type="date"
                value={fechaEstimada}
                onChange={(e) => setFechaEstimada(e.target.value)}
                className="w-full border rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Responsable</label>
              <input
                type="text"
                value={responsable}
                onChange={(e) => setResponsable(e.target.value)}
                className="w-full border rounded-md px-3 py-2 text-sm"
                placeholder="Nombre"
              />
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
            <button type="submit" className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">
              Crear Operacion
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
